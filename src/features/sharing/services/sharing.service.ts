
import type { PublicChristmasTree } from "../../../types/tree.types";

export interface TreeShareData {
  treeId: string;
  treeSlug: string;
  treeName: string;
  publicUrl: string;
  qrCodeUrl: string;
}

export interface ShareTreeInput {
  tree: Pick<
    PublicChristmasTree,
    "id" | "slug" | "name" | "status"
  >;
  baseUrl?: string;
}

const DEFAULT_BASE_URL = import.meta.env.VITE_APP_URL || window.location.origin;

const MAX_SLUG_LENGTH = 80;

/**
 * Normaliza y valida el identificador público del árbol.
 */
function normalizeSlug(slug: string): string {
  const normalized = slug.trim().toLowerCase();

  if (
    !normalized ||
    normalized.length > MAX_SLUG_LENGTH ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalized)
  ) {
    throw new Error("El enlace del árbol no es válido.");
  }

  return normalized;
}

/**
 * Obtiene la URL base de la aplicación.
 */
function normalizeBaseUrl(baseUrl?: string): string {
  const candidate = (baseUrl || DEFAULT_BASE_URL).trim();

  try {
    const url = new URL(candidate);

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      throw new Error();
    }

    return url.origin;
  } catch {
    throw new Error("La dirección de la aplicación no es válida.");
  }
}

/**
 * Genera el enlace público del árbol.
 */
export function getPublicTreeUrl(
  slug: string,
  baseUrl?: string
): string {
  const normalizedSlug = normalizeSlug(slug);
  const normalizedBaseUrl = normalizeBaseUrl(baseUrl);

  return `${normalizedBaseUrl}/arbol/${encodeURIComponent(
    normalizedSlug
  )}`;
}

/**
 * Genera la URL del código QR.
 */
export function getTreeQRCodeUrl(
  publicUrl: string,
  size = 220
): string {
  const normalizedSize = Math.min(
    Math.max(Math.round(size), 100),
    1000
  );

  let validatedUrl: URL;

  try {
    validatedUrl = new URL(publicUrl);
  } catch {
    throw new Error("La URL para generar el QR no es válida.");
  }

  if (
    validatedUrl.protocol !== "https:" &&
    validatedUrl.protocol !== "http:"
  ) {
    throw new Error("El enlace del QR debe utilizar HTTP o HTTPS.");
  }

  return (
    "https://api.qrserver.com/v1/create-qr-code/" +
    `?size=${normalizedSize}x${normalizedSize}` +
    `&data=${encodeURIComponent(validatedUrl.toString())}` +
    "&format=png&margin=12"
  );
}

/**
 * Construye toda la información necesaria para compartir un árbol.
 */
export function createTreeShareData({
  tree,
  baseUrl,
}: ShareTreeInput): TreeShareData {
  if (!tree.id) {
    throw new Error("El árbol no tiene un identificador válido.");
  }

  if (tree.status !== "active") {
    throw new Error("Este árbol no está disponible públicamente.");
  }

  const publicUrl = getPublicTreeUrl(tree.slug, baseUrl);

  return {
    treeId: tree.id,
    treeSlug: tree.slug,
    treeName: tree.name,
    publicUrl,
    qrCodeUrl: getTreeQRCodeUrl(publicUrl),
  };
}

/**
 * Comprueba si una URL corresponde al enlace público de un árbol.
 */
export function isValidPublicTreeUrl(
  value: string
): boolean {
  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return false;
    }

    const match = url.pathname.match(
      /^\/arbol\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/
    );

    return Boolean(
      match &&
      match[1].length <= MAX_SLUG_LENGTH
    );
  } catch {
    return false;
  }
}

/**
 * Extrae el identificador público de un árbol desde su URL.
 */
export function getSlugFromPublicUrl(
  value: string
): string | null {
  try {
    const url = new URL(value);

    const match = url.pathname.match(
      /^\/arbol\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/
    );

    if (!match || match[1].length > MAX_SLUG_LENGTH) {
      return null;
    }

    return match[1];
  } catch {
    return null;
  }
}
