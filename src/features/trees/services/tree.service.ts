
import { supabase } from "../../../lib/supabase";

import type {
  CreateTreeInput,
  CreateTreeResponse,
  PublicTreeResponse,
} from "../../../types/tree.types";

// =====================================================
// MANEJO DE ERRORES
// =====================================================

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Ocurrió un error al gestionar el árbol.";
}

// =====================================================
// CREAR ÁRBOL
// =====================================================

/**
 * Crea un árbol mediante la Edge Function create-tree.
 *
 * El token privado del propietario se devuelve únicamente
 * durante la creación y debe guardarse en la sesión.
 */
export async function createTree(
  input: CreateTreeInput
): Promise<CreateTreeResponse> {
  const ownerName = input.ownerName.trim();
  const name = input.name.trim();
  const description = input.description?.trim() ?? "";

  // ---------------------------------------------------
  // 1. VALIDACIONES
  // ---------------------------------------------------

  if (ownerName.length < 1 || ownerName.length > 100) {
    throw new Error(
      "El nombre del propietario debe tener entre 1 y 100 caracteres."
    );
  }

  if (name.length < 3 || name.length > 60) {
    throw new Error(
      "El nombre del árbol debe tener entre 3 y 60 caracteres."
    );
  }

  if (description.length > 180) {
    throw new Error(
      "La descripción no puede superar los 180 caracteres."
    );
  }

  // ---------------------------------------------------
  // 2. INVOCAR EDGE FUNCTION
  // ---------------------------------------------------

  const { data, error } = await supabase.functions.invoke(
    "create-tree",
    {
      body: {
        ownerName,
        name,
        description: description || null,
        customizations: input.customizations ?? {},
      },
    }
  );

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  // ---------------------------------------------------
  // 3. VALIDAR RESPUESTA
  // ---------------------------------------------------

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(
      "El servidor devolvió una respuesta no válida."
    );
  }

  const response = data as CreateTreeResponse;

  if (
    response.success !== true ||
    !response.tree ||
    !response.settings ||
    !response.ownerToken
  ) {
    throw new Error(
      response.message ||
        "No fue posible crear el árbol. Verifica la respuesta del servidor."
    );
  }

  return response;
}

// =====================================================
// OBTENER ÁRBOL PÚBLICO
// =====================================================

/**
 * Obtiene un árbol público mediante la Edge Function
 * get-public-tree.
 *
 * No consulta directamente las tablas de Supabase desde
 * el navegador, respetando las políticas RLS.
 */
export async function getPublicTree(
  slug: string
): Promise<PublicTreeResponse> {
  const normalizedSlug = slug.trim().toLowerCase();

  // ---------------------------------------------------
  // 1. VALIDAR IDENTIFICADOR
  // ---------------------------------------------------

  if (
    !normalizedSlug ||
    normalizedSlug.length > 80 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizedSlug)
  ) {
    throw new Error(
      "El identificador del árbol no es válido."
    );
  }

  // ---------------------------------------------------
  // 2. INVOCAR EDGE FUNCTION
  // ---------------------------------------------------

  const { data, error } = await supabase.functions.invoke(
    "get-public-tree",
    {
      body: {
        slug: normalizedSlug,
      },
    }
  );

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  // ---------------------------------------------------
  // 3. VALIDAR RESPUESTA
  // ---------------------------------------------------

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(
      "El servidor devolvió una respuesta no válida."
    );
  }

  const response = data as PublicTreeResponse & {
    message?: string;
    error?: string;
  };

  if (
    response.success !== true ||
    !response.tree ||
    !response.settings
  ) {
    throw new Error(
      response.error ||
        response.message ||
        "El árbol no existe o no está disponible."
    );
  }

  if (
    typeof response.gifts_opened !== "boolean" ||
    !Array.isArray(response.gifts)
  ) {
    throw new Error(
      "El servidor devolvió información incompleta sobre los regalos."
    );
  }

  // ---------------------------------------------------
  // 4. DEVOLVER DATOS PÚBLICOS
  // ---------------------------------------------------

  return {
    success: response.success,
    tree: response.tree,
    settings: response.settings,
    gifts_opened: response.gifts_opened,
    gifts: response.gifts,
  };
}
