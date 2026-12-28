
/// <reference types="deno" />

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-application-name",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const RELEASE_DATE = "2027-12-25T00:00:00-06:00";
const MAX_CUSTOMIZATIONS_SIZE = 10_000;

interface CreateTreeRequest {
  ownerName?: unknown;
  name?: unknown;
  description?: unknown;
  slug?: unknown;
  customizations?: unknown;
}

interface TreeCustomizations {
  name: string;
  description: string | null;
  appearance: Record<string, unknown>;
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
// VALIDAR CUSTOMIZATIONS
// =====================================================

function normalizeCustomizations(
  value: unknown,
): Record<string, unknown> {
  if (value === undefined || value === null) {
    return {};
  }

  if (
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error(
      "La personalización del árbol no tiene un formato válido.",
    );
  }

  const serialized = JSON.stringify(value);

  if (
    !serialized ||
    new TextEncoder().encode(serialized).length >
      MAX_CUSTOMIZATIONS_SIZE
  ) {
    throw new Error(
      "La personalización del árbol supera el tamaño permitido.",
    );
  }

  return value as Record<string, unknown>;
}

// =====================================================
// EDGE FUNCTION
// =====================================================

Deno.serve(async (request: Request) => {
  // -------------------------------------------------
  // 1. MÉTODO HTTP Y CORS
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
          {
            error:
              "La solicitud no tiene un formato válido.",
          },
          400,
        );
      }

      body = parsed as CreateTreeRequest;
    } catch {
      return jsonResponse(
        {
          error:
            "El cuerpo de la solicitud debe ser JSON válido.",
        },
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

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    // -------------------------------------------------
    // 5. VALIDAR NOMBRE DEL PROPIETARIO
    // -------------------------------------------------

    if (
      ownerName.length < 1 ||
      ownerName.length > 100
    ) {
      return jsonResponse(
        {
          error:
            "El nombre del propietario debe tener entre 1 y 100 caracteres.",
        },
        400,
      );
    }

    // -------------------------------------------------
    // 6. VALIDAR NOMBRE DEL ÁRBOL
    // -------------------------------------------------

    if (name.length < 3 || name.length > 60) {
      return jsonResponse(
        {
          error:
            "El nombre del árbol debe tener entre 3 y 60 caracteres.",
        },
        400,
      );
    }

    // -------------------------------------------------
    // 7. VALIDAR DESCRIPCIÓN
    // -------------------------------------------------

    if (description.length > 180) {
      return jsonResponse(
        {
          error:
            "La descripción no puede superar los 180 caracteres.",
        },
        400,
      );
    }

    // -------------------------------------------------
    // 8. GENERAR Y VALIDAR SLUG
    // -------------------------------------------------

    const requestedSlug =
      typeof body.slug === "string"
        ? body.slug
        : name;

    const slug = normalizeSlug(requestedSlug);

    if (
      !slug ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    ) {
      return jsonResponse(
        {
          error:
            "El identificador del árbol no es válido.",
        },
        400,
      );
    }

    // -------------------------------------------------
    // 9. VALIDAR PERSONALIZACIÓN
    // -------------------------------------------------

    let appearance: Record<string, unknown>;

    try {
      appearance = normalizeCustomizations(
        body.customizations,
      );
    } catch (error) {
      return jsonResponse(
        {
          error:
            error instanceof Error
              ? error.message
              : "La personalización no es válida.",
        },
        400,
      );
    }

    const customizations: TreeCustomizations = {
      name,
      description: description || null,
      appearance,
    };

    // -------------------------------------------------
    // 10. CONEXIÓN SEGURA CON SUPABASE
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
    // 11. GENERAR CREDENCIALES PRIVADAS
    // -------------------------------------------------

    const ownerToken = generateOwnerToken();

    const ownerTokenHash = await hashToken(ownerToken);

    // -------------------------------------------------
    // 12. CREAR ÁRBOL
    // -------------------------------------------------

    const { data: createdTree, error: treeError } =
      await supabase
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
          gifts_opened_at,
          created_at,
          updated_at
        `)
        .single();

    if (treeError || !createdTree) {
      if (treeError?.code === "23505") {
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
        treeError?.code ?? "UNKNOWN",
      );

      return jsonResponse(
        {
          error: "No fue posible crear el árbol.",
        },
        500,
      );
    }

    // -------------------------------------------------
    // 13. GUARDAR PERSONALIZACIÓN
    // -------------------------------------------------
    // La migración 001 crea tree_settings automáticamente
    // mediante un trigger después de insertar el árbol.

    const { error: settingsUpdateError } = await supabase
      .from("tree_settings")
      .update({
        customizations,
      })
      .eq("tree_id", createdTree.id);

    if (settingsUpdateError) {
      console.error(
        "Error guardando configuración:",
        settingsUpdateError.code,
      );

      // Evita conservar un árbol creado parcialmente.
      // La eliminación en cascada elimina sus settings.
      const { error: rollbackError } = await supabase
        .from("trees")
        .delete()
        .eq("id", createdTree.id);

      if (rollbackError) {
        console.error(
          "Error revirtiendo creación:",
          rollbackError.code,
        );
      }

      return jsonResponse(
        {
          error:
            "No fue posible guardar la configuración del árbol.",
        },
        500,
      );
    }

    // -------------------------------------------------
    // 14. OBTENER CONFIGURACIÓN COMPLETA
    // -------------------------------------------------

    const { data: settings, error: settingsError } =
      await supabase
        .from("tree_settings")
        .select(`
          tree_id,
          theme,
          allow_anonymous,
          allow_named_gifts,
          allow_virtual_gifts,
          allow_money_gifts,
          customizations,
          payment_instructions,
          created_at,
          updated_at
        `)
        .eq("tree_id", createdTree.id)
        .single();

    if (settingsError || !settings) {
      console.error(
        "Error obteniendo configuración:",
        settingsError?.code ?? "SETTINGS_NOT_FOUND",
      );

      const { error: rollbackError } = await supabase
        .from("trees")
        .delete()
        .eq("id", createdTree.id);

      if (rollbackError) {
        console.error(
          "Error revirtiendo creación:",
          rollbackError.code,
        );
      }

      return jsonResponse(
        {
          error:
            "No fue posible recuperar la configuración del árbol.",
        },
        500,
      );
    }

    // -------------------------------------------------
    // 15. CONSTRUIR RESPUESTA
    // -------------------------------------------------
    // name y description viven en customizations,
    // no son columnas de la tabla trees.

    const tree = {
      ...createdTree,
      name,
      description: description || null,
    };

    // -------------------------------------------------
    // 16. RESPUESTA
    // -------------------------------------------------

    return jsonResponse(
      {
        success: true,
        message: "Árbol creado correctamente.",
        tree,
        settings,

        // El token original se entrega una sola vez.
        // En la base de datos solo se guarda su hash.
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
      {
        error: "Ocurrió un error inesperado.",
      },
      500,
    );
  }
});
