
/// <reference types="deno" />

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface OpenGiftsRequest {
  slug?: unknown;
  ownerToken?: unknown;
}

function jsonResponse(
  data: Record<string, unknown>,
  status = 200,
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

// =====================================================
// VALIDAR UUID
// =====================================================

function isValidSlug(value: string): boolean {
  return (
    value.length <= 80 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
  );
}

// =====================================================
// GENERAR SHA-256 EN HEXADECIMAL
// Compatible con create-tree
// =====================================================

async function hashToken(token: string): Promise<string> {
  const encoded = new TextEncoder().encode(token);

  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoded,
  );

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// =====================================================
// COMPARACIÓN CONSTANT-TIME
// =====================================================

function safeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let result = 0;

  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

// =====================================================
// EDGE FUNCTION
// =====================================================

Deno.serve(async (req: Request) => {
  // -------------------------------------------------
  // 1. MÉTODO HTTP
  // -------------------------------------------------

  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return jsonResponse(
      { error: "Método no permitido." },
      405,
    );
  }

  try {
    // -------------------------------------------------
    // 2. CONFIGURACIÓN DE SUPABASE
    // -------------------------------------------------

    const supabaseUrl = Deno.env.get("SUPABASE_URL");

    const serviceRoleKey = Deno.env.get(
      "SUPABASE_SERVICE_ROLE_KEY",
    );

    if (!supabaseUrl || !serviceRoleKey) {
      console.error(
        "Falta configuración interna de Supabase.",
      );

      return jsonResponse(
        { error: "Error de configuración del servidor." },
        500,
      );
    }

    // -------------------------------------------------
    // 3. VALIDAR SOLICITUD
    // -------------------------------------------------

    let body: OpenGiftsRequest;

    try {
      const parsed: unknown = await req.json();

      if (
        typeof parsed !== "object" ||
        parsed === null ||
        Array.isArray(parsed)
      ) {
        return jsonResponse(
          { error: "La solicitud no tiene un formato válido." },
          400,
        );
      }

      body = parsed as OpenGiftsRequest;
    } catch {
      return jsonResponse(
        { error: "El cuerpo de la solicitud debe ser JSON válido." },
        400,
      );
    }

    const slug =
      typeof body.slug === "string"
        ? body.slug.trim().toLowerCase()
        : "";

    const ownerToken =
      typeof body.ownerToken === "string"
        ? body.ownerToken.trim()
        : "";

    if (!slug || !ownerToken) {
      return jsonResponse(
        {
          error:
            "Debes proporcionar el árbol y su token privado.",
        },
        400,
      );
    }

    if (!isValidSlug(slug)) {
      return jsonResponse(
        { error: "El identificador del árbol no es válido." },
        400,
      );
    }

    // create-tree genera un token de 32 bytes en base64url.
    // Su representación sin padding tiene 43 caracteres.
    if (!/^[A-Za-z0-9_-]{43}$/.test(ownerToken)) {
      return jsonResponse(
        { error: "Token privado no válido." },
        401,
      );
    }

    // -------------------------------------------------
    // 4. CONEXIÓN SEGURA
    // -------------------------------------------------

    const supabase = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );

    // -------------------------------------------------
    // 5. CALCULAR HASH DEL TOKEN
    // -------------------------------------------------

    const tokenHash = await hashToken(ownerToken);

    // -------------------------------------------------
    // 6. BUSCAR ÁRBOL
    // -------------------------------------------------

    const { data: tree, error: treeError } =
      await supabase
        .from("trees")
        .select(`
          id,
          slug,
          status,
          release_at,
          gifts_opened_at,
          owner_token_hash
        `)
        .eq("slug", slug)
        .maybeSingle();

    if (treeError) {
      console.error(
        "Error consultando árbol:",
        treeError.code,
      );

      return jsonResponse(
        { error: "No fue posible consultar el árbol." },
        500,
      );
    }

    if (!tree || tree.status !== "active") {
      return jsonResponse(
        {
          error:
            "Árbol no disponible o credenciales incorrectas.",
        },
        404,
      );
    }

    // -------------------------------------------------
    // 7. VERIFICAR PROPIETARIO
    // -------------------------------------------------

    if (
      typeof tree.owner_token_hash !== "string" ||
      !safeCompare(tokenHash, tree.owner_token_hash)
    ) {
      return jsonResponse(
        {
          error:
            "Árbol no disponible o credenciales incorrectas.",
        },
        401,
      );
    }

    // -------------------------------------------------
    // 8. COMPROBAR APERTURA ANTERIOR
    // -------------------------------------------------

    if (tree.gifts_opened_at) {
      return jsonResponse({
        success: true,
        alreadyOpened: true,
        openedAt: tree.gifts_opened_at,
        message: "Los regalos ya fueron desbloqueados.",
      });
    }

    // -------------------------------------------------
    // 9. VALIDAR FECHA DE DESBLOQUEO
    // -------------------------------------------------

    const now = new Date();

    const releaseDate = new Date(tree.release_at);

    if (Number.isNaN(releaseDate.getTime())) {
      console.error("Fecha de desbloqueo inválida.");

      return jsonResponse(
        { error: "La fecha de desbloqueo no es válida." },
        500,
      );
    }

    if (now.getTime() < releaseDate.getTime()) {
      return jsonResponse(
        {
          error: "Todavía no puedes abrir los regalos.",
          availableAt: tree.release_at,
          message:
            "Podrás iniciar la apertura cuando llegue la fecha establecida.",
        },
        403,
      );
    }

    // -------------------------------------------------
    // 10. REGISTRAR APERTURA
    // -------------------------------------------------

    const openedAt = now.toISOString();

    const { data: updatedTree, error: updateError } =
      await supabase
        .from("trees")
        .update({
          gifts_opened_at: openedAt,
        })
        .eq("id", tree.id)
        .eq("status", "active")
        .is("gifts_opened_at", null)
        .lte("release_at", openedAt)
        .select("id, gifts_opened_at")
        .maybeSingle();

    if (updateError) {
      console.error(
        "Error iniciando apertura:",
        updateError.code,
      );

      return jsonResponse(
        { error: "No fue posible iniciar la apertura." },
        500,
      );
    }

    // -------------------------------------------------
    // 11. VERIFICAR ACTUALIZACIÓN
    // -------------------------------------------------

    if (!updatedTree) {
      const {
        data: currentTree,
        error: currentError,
      } = await supabase
        .from("trees")
        .select("gifts_opened_at, release_at")
        .eq("id", tree.id)
        .maybeSingle();

      if (currentError) {
        console.error(
          "Error verificando apertura:",
          currentError.code,
        );

        return jsonResponse(
          { error: "No fue posible verificar la apertura." },
          500,
        );
      }

      if (currentTree?.gifts_opened_at) {
        return jsonResponse({
          success: true,
          alreadyOpened: true,
          openedAt: currentTree.gifts_opened_at,
          message: "Los regalos ya fueron desbloqueados.",
        });
      }

      return jsonResponse(
        { error: "No fue posible iniciar la apertura." },
        409,
      );
    }

    // -------------------------------------------------
    // 12. RESPUESTA EXITOSA
    // -------------------------------------------------

    return jsonResponse({
      success: true,
      alreadyOpened: false,
      openedAt: updatedTree.gifts_opened_at,
      message: "¡La apertura de regalos ha comenzado!",
    });
  } catch (error) {
    console.error(
      "Error inesperado en open-gifts:",
      error instanceof Error
        ? error.message
        : "Error desconocido",
    );

    return jsonResponse(
      { error: "Ocurrió un error al iniciar la apertura." },
      500,
    );
  }
});
