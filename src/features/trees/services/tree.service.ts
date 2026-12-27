
import { supabase } from "../../../lib/supabase";

import type {
  CreateTreeInput,
  CreateTreeResponse,
  PublicTreeResponse,
} from "../../../types/tree.types";

const TREE_SELECT = `
  id,
  slug,
  name,
  description,
  status,
  created_at,
  updated_at
`;

const SETTINGS_SELECT = `
  id,
  tree_id,
  allow_anonymous,
  allow_named_gifts,
  allow_virtual_gifts,
  allow_money_gifts,
  gifts_open_at,
  gifts_opened_at,
  payment_instructions,
  created_at,
  updated_at
`;

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Ocurrió un error al gestionar el árbol.";
}

/**
 * Crea un árbol mediante la Edge Function.
 * El token del propietario solo se devuelve al crearlo.
 */
export async function createTree(
  input: CreateTreeInput
): Promise<CreateTreeResponse> {
  const name = input.name.trim();
  const description = input.description?.trim() ?? "";

  if (name.length < 3 || name.length > 60) {
    throw new Error(
      "El nombre debe tener entre 3 y 60 caracteres."
    );
  }

  if (description.length > 180) {
    throw new Error(
      "La descripción no puede superar los 180 caracteres."
    );
  }

  const { data, error } = await supabase.functions.invoke(
    "create-tree",
    {
      body: {
        name,
        description: description || null,
      },
    }
  );

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  if (!data || typeof data !== "object") {
    throw new Error(
      "El servidor devolvió una respuesta no válida."
    );
  }

  const response = data as CreateTreeResponse;

  if (
    !response.success ||
    !response.tree ||
    !response.ownerToken
  ) {
    throw new Error(
      "No fue posible crear el árbol. Verifica la respuesta del servidor."
    );
  }

  return response;
}

/**
 * Obtiene un árbol público por su identificador.
 */
export async function getPublicTree(
  slug: string
): Promise<PublicTreeResponse> {
  const normalizedSlug = slug.trim().toLowerCase();

  if (!normalizedSlug) {
    throw new Error("Debes proporcionar el identificador del árbol.");
  }

  const { data: tree, error: treeError } = await supabase
    .from("trees")
    .select(TREE_SELECT)
    .eq("slug", normalizedSlug)
    .eq("status", "active")
    .maybeSingle();

  if (treeError) {
    throw new Error(getErrorMessage(treeError));
  }

  if (!tree) {
    throw new Error("El árbol no existe o no está disponible.");
  }

  const { data: settings, error: settingsError } = await supabase
    .from("tree_settings")
    .select(SETTINGS_SELECT)
    .eq("tree_id", tree.id)
    .maybeSingle();

  if (settingsError) {
    throw new Error(getErrorMessage(settingsError));
  }

  if (!settings) {
    throw new Error(
      "No fue posible encontrar la configuración del árbol."
    );
  }

  return {
    tree,
    settings,
  } as PublicTreeResponse;
}
