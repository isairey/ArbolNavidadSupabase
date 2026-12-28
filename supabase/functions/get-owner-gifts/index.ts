
/// <reference types="deno" />

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-application-name",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};

interface OwnerGiftsRequest {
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
// GENERAR HASH SHA-256
// Debe coincidir con create-tree.
// =====================================================

async function hashToken(token: string): Promise<string> {
  const encoded = new TextEncoder().encode(token);

  const hash = await crypto.subtle.digest(
    "SHA-256",
    encoded,
  );

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// =====================================================
// COMPARACIÓN CONSTANTE DEL HASH
// =====================================================

function hashesMatch(
  expected: string,
  received: string,
): boolean {
  if (expected.length !== received.length) {
    return false;
  }

  let difference = 0;

  for (let index = 0; index < expected.length; index++) {
    difference |=
      expected.charCodeAt(index) ^
      received.charCodeAt(index);
  }

  return difference === 0;
}

// =====================================================
// EDGE FUNCTION
// =====================================================

Deno.serve(async (request: Request) => {
  // -------------------------------------------------
  // 1. CORS Y MÉTODO HTTP
  // -------------------------------------------------

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  if (request.method !== "POST") {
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
    // 3. VALIDAR CUERPO
    // -------------------------------------------------

    let body: OwnerGiftsRequest;

    try {
      const parsed: unknown = await request.json();

      if (
        typeof parsed !== "object" ||
        parsed === null ||
        Array.isArray(parsed)
      ) {
        return jsonResponse(
          { error: "El cuerpo de la solicitud no es válido." },
          400,
        );
      }

      body = parsed as OwnerGiftsRequest;
    } catch {
      return jsonResponse(
        { error: "El cuerpo de la solicitud debe ser JSON válido." },
        400,
      );
    }

    // -------------------------------------------------
    // 4. VALIDAR SLUG
    // -------------------------------------------------

    const slug =
      typeof body.slug === "string"
        ? body.slug.trim().toLowerCase()
        : "";

    if (
      !slug ||
      slug.length > 80 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    ) {
      return jsonResponse(
        { error: "El identificador del árbol no es válido." },
        400,
      );
    }

    // -------------------------------------------------
    // 5. VALIDAR TOKEN PRIVADO
    // -------------------------------------------------

    const ownerToken =
      typeof body.ownerToken === "string"
        ? body.ownerToken.trim()
        : "";

    if (!/^[A-Za-z0-9_-]{43}$/.test(ownerToken)) {
      return jsonResponse(
        { error: "Credenciales de propietario no válidas." },
        401,
      );
    }

    // -------------------------------------------------
    // 6. CONEXIÓN SEGURA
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
    // 7. BUSCAR ÁRBOL Y HASH DEL TOKEN
    // -------------------------------------------------

    const { data: tree, error: treeError } =
      await supabase
        .from("trees")
        .select("id, status, owner_token_hash")
        .eq("slug", slug)
        .maybeSingle();

    if (treeError) {
      console.error(
        "Error consultando árbol:",
        treeError.code,
      );

      return jsonResponse(
        { error: "No fue posible validar el árbol." },
        500,
      );
    }

    if (!tree || tree.status !== "active") {
      return jsonResponse(
        { error: "El árbol no existe o no está disponible." },
        404,
      );
    }

    // -------------------------------------------------
    // 8. VERIFICAR PROPIETARIO
    // -------------------------------------------------

    const receivedHash = await hashToken(ownerToken);

    if (
      typeof tree.owner_token_hash !== "string" ||
      !hashesMatch(tree.owner_token_hash, receivedHash)
    ) {
      return jsonResponse(
        { error: "No tienes autorización para consultar estos regalos." },
        401,
      );
    }

    // -------------------------------------------------
    // 9. CONSULTAR REGALOS DEL ÁRBOL
    // -------------------------------------------------
    // El propietario puede consultar todos los estados:
    // pending, received, hidden y removed.
    //
    // Los diseños se recuperan mediante gift_design_id.

    const { data: gifts, error: giftsError } =
      await supabase
        .from("gifts")
        .select(`
          id,
          tree_id,
          gift_design_id,
          gift_type,
          sender_name,
          is_anonymous,
          message,
          status,
          created_at,
          gift_design:gift_designs (
            id,
            name,
            description,
            image_url,
            color,
            ribbon,
            shape,
            texture
          )
        `)
        .eq("tree_id", tree.id)
        .order("created_at", { ascending: false });

    if (giftsError) {
      console.error(
        "Error consultando regalos:",
        giftsError.code,
      );

      return jsonResponse(
        { error: "No fue posible recuperar los regalos." },
        500,
      );
    }

    // -------------------------------------------------
    // 10. RESPUESTA
    // -------------------------------------------------

    return jsonResponse({
      success: true,
      gifts: gifts ?? [],
      total: gifts?.length ?? 0,
    });
  } catch (error) {
    console.error(
      "Error inesperado en get-owner-gifts:",
      error instanceof Error
        ? error.message
        : "Error desconocido",
    );

    return jsonResponse(
      { error: "Ocurrió un error inesperado." },
      500,
    );
  }
});
