
/// <reference types="deno" />

import { createClient } from "@supabase/supabase-js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const RELEASE_DATE = "2027-12-25T00:00:00-06:00";

interface CreateTreeRequest {
  ownerName?: unknown;
  slug?: unknown;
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
// GENERAR TOKEN PRIVADO
// =====================================================

function generateOwnerToken(): string {
  const bytes = new Uint8Array(32);

  crypto.getRandomValues(bytes);

  const binary = Array.from(bytes)
    .map((byte) => String.fromCharCode(byte))
    .join("");

  // Base64 URL-safe sin padding.
  // 32 bytes producen exactamente 43 caracteres.
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

// =====================================================
// GENERAR HASH SHA-256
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
// NORMALIZAR SLUG
// =====================================================

function normalizeSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

// =====================================================
// EDGE FUNCTION
// =====================================================

Deno.serve(async (request: Request) => {
  // -------------------------------------------------
  // 1. MÉTODO HTTP
  // -------------------------------------------------

  if (request.method === "OPTIONS") {
    return new Response("ok", {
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
    // 3. VALIDAR CUERPO DE LA SOLICITUD
    // -------------------------------------------------

    let body: CreateTreeRequest;

    try {
      const parsed: unknown = await request.json();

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

      body = parsed as CreateTreeRequest;
    } catch {
      return jsonResponse(
        { error: "El cuerpo de la solicitud debe ser JSON válido." },
        400,
      );
    }

    // -------------------------------------------------
    // 4. NORMALIZAR DATOS
    // -------------------------------------------------

    const ownerName =
      typeof body.ownerName === "string"
        ? body.ownerName.trim()
        : "";

    const requestedSlug =
      typeof body.slug === "string"
        ? body.slug
        : ownerName;

    // -------------------------------------------------
    // 5. VALIDAR NOMBRE
    // -------------------------------------------------

    if (
      !ownerName ||
      ownerName.length > 100
    ) {
      return jsonResponse(
        {
          error:
            "El nombre debe tener entre 1 y 100 caracteres.",
        },
        400,
      );
    }

    // -------------------------------------------------
    // 6. VALIDAR SLUG
    // -------------------------------------------------

    if (typeof requestedSlug !== "string") {
      return jsonResponse(
        { error: "El identificador del árbol no es válido." },
        400,
      );
    }

    const slug = normalizeSlug(requestedSlug);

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
    // 7. CONEXIÓN SEGURA CON SUPABASE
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
    // 8. GENERAR CREDENCIALES PRIVADAS
    // -------------------------------------------------

    const ownerToken = generateOwnerToken();

    const ownerTokenHash = await hashToken(ownerToken);

    // -------------------------------------------------
    // 9. CREAR ÁRBOL
    // -------------------------------------------------

    const { data: tree, error } = await supabase
      .from("trees")
      .insert({
        slug,
        owner_name: ownerName,
        owner_token_hash: ownerTokenHash,
        status: "active",
        release_at: RELEASE_DATE,
      })
      .select(`
        id,
        slug,
        owner_name,
        status,
        release_at,
        created_at
      `)
      .single();

    // -------------------------------------------------
    // 10. MANEJAR ERRORES DE BASE DE DATOS
    // -------------------------------------------------

    if (error) {
      if (error.code === "23505") {
        return jsonResponse(
          {
            error:
              "Este identificador de árbol ya está ocupado.",
            code: "TREE_SLUG_ALREADY_EXISTS",
          },
          409,
        );
      }

      console.error(
        "Error creando árbol:",
        error.code,
      );

      return jsonResponse(
        { error: "No fue posible crear el árbol." },
        500,
      );
    }

    // -------------------------------------------------
    // 11. RESPUESTA
    // -------------------------------------------------

    return jsonResponse(
      {
        success: true,
        message: "Árbol creado correctamente.",
        tree,

        // El token original se entrega una sola vez.
        // Nunca se almacena en la base de datos.
        ownerToken,
      },
      201,
    );
  } catch (error) {
    console.error(
      "Error inesperado en create-tree:",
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
