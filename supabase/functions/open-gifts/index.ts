/// <reference types="deno" />
import { createClient } from "@supabase/supabase-js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface OpenGiftsRequest {
  slug: string;
  ownerToken: string;
}

function jsonResponse(
  data: unknown,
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

// Generar SHA-256 en hexadecimal.
// Debe coincidir con el formato utilizado en create-tree.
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

function safeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) return false;

  let result = 0;

  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return jsonResponse({
      error: "Método no permitido.",
    }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get(
      "SUPABASE_SERVICE_ROLE_KEY",
    );

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error(
        "Configuración de Supabase incompleta.",
      );
    }

    const body = await req.json() as OpenGiftsRequest;

    const slug = body.slug?.trim();
    const ownerToken = body.ownerToken?.trim();

    if (!slug || !ownerToken) {
      return jsonResponse({
        error: "Debes proporcionar el árbol y su token privado.",
      }, 400);
    }

    if (
      ownerToken.length < 30 ||
      ownerToken.length > 200
    ) {
      return jsonResponse({
        error: "Token privado no válido.",
      }, 401);
    }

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

    // 1. Calcular el hash del token recibido.
    const tokenHash = await hashToken(ownerToken);

    // 2. Buscar el árbol y comprobar su propietario.
    const { data: tree, error: treeError } = await supabase
      .from("trees")
      .select(
        "id, slug, status, release_at, gifts_opened_at, owner_token_hash",
      )
      .eq("slug", slug)
      .maybeSingle();

    if (treeError) throw treeError;

    if (!tree || tree.status !== "active") {
      return jsonResponse({
        error: "Árbol no disponible o credenciales incorrectas.",
      }, 404);
    }

    // 3. Validar el token privado.
    if (!safeCompare(tokenHash, tree.owner_token_hash)) {
      return jsonResponse({
        error: "Árbol no disponible o credenciales incorrectas.",
      }, 401);
    }

    // 4. Comprobar si ya se inició la apertura.
    if (tree.gifts_opened_at) {
      return jsonResponse({
        success: true,
        alreadyOpened: true,
        openedAt: tree.gifts_opened_at,
        message: "Los regalos ya fueron desbloqueados.",
      });
    }

    // 5. Comprobar la fecha de desbloqueo.
    const now = new Date();
    const releaseDate = new Date(tree.release_at);

    if (Number.isNaN(releaseDate.getTime())) {
      throw new Error("Fecha de apertura no válida.");
    }

    if (now.getTime() < releaseDate.getTime()) {
      return jsonResponse({
        error: "Todavía no puedes abrir los regalos.",
        availableAt: tree.release_at,
      }, 403);
    }

    // 6. Registrar el inicio de apertura.
    // El filtro evita que dos solicitudes simultáneas
    // sobrescriban la fecha de apertura.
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

    if (updateError) throw updateError;

    // 7. Comprobar el resultado de la actualización.
    if (!updatedTree) {
      const { data: currentTree, error: currentError } =
        await supabase
          .from("trees")
          .select("gifts_opened_at, release_at")
          .eq("id", tree.id)
          .maybeSingle();

      if (currentError) throw currentError;

      if (currentTree?.gifts_opened_at) {
        return jsonResponse({
          success: true,
          alreadyOpened: true,
          openedAt: currentTree.gifts_opened_at,
          message: "Los regalos ya fueron desbloqueados.",
        });
      }

      return jsonResponse({
        error: "No fue posible iniciar la apertura.",
      }, 409);
    }

    return jsonResponse({
      success: true,
      alreadyOpened: false,
      openedAt: updatedTree.gifts_opened_at,
      message: "¡La apertura de regalos ha comenzado!",
    });
  } catch (error) {
    console.error("open-gifts:", error);

    return jsonResponse({
      error: "Ocurrió un error al iniciar la apertura.",
    }, 500);
  }
});
