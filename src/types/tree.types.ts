
export type TreeStatus = "active" | "disabled" | "deleted";

// =====================================================
// JSON
// =====================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// =====================================================
// DECORACIONES
// =====================================================

export type DecorationType =
  | "ornament"
  | "star"
  | "snowflake"
  | "bell"
  | "candy"
  | "heart";

export interface TreeDecoration {
  id: string;
  type: DecorationType;
  color: string;
  size?: number;
  position: {
    x: number;
    y: number;
  };
}

// =====================================================
// APARIENCIA
// =====================================================

export interface TreeAppearance {
  backgroundColor: string;
  decorations: TreeDecoration[];
}

// =====================================================
// ÁRBOL
// =====================================================

/**
 * Columnas reales de public.trees.
 */
export interface ChristmasTree {
  id: string;
  slug: string;
  owner_name: string;
  status: TreeStatus;
  release_at: string;
  gifts_opened_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Datos públicos adicionales recuperados
 * desde tree_settings.customizations.
 */
export interface PublicChristmasTree extends ChristmasTree {
  name: string;
  description: string | null;
}

// =====================================================
// PERSONALIZACIONES
// =====================================================

export interface TreeCustomizations {
  name: string;
  description: string | null;
  appearance: TreeAppearance;
}

// =====================================================
// CONFIGURACIÓN
// =====================================================

export interface TreeSettings {
  tree_id: string;
  theme: string;
  allow_anonymous: boolean;
  allow_named_gifts: boolean;
  allow_virtual_gifts: boolean;
  allow_money_gifts: boolean;
  customizations: Json;
  payment_instructions: Json;
  created_at: string;
  updated_at: string;
}

// =====================================================
// DISEÑO DE REGALO
// =====================================================

export interface PublicGiftDesign {
  name: string;
  image_url: string | null;
  color: string | null;
  ribbon: string | null;
  shape: string | null;
  texture: string | null;
}





/**
 * Diseño disponible para seleccionar al enviar un regalo.
 */
export interface GiftDesign {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  color: string | null;
  ribbon: string | null;
  shape: string | null;
  texture: string | null;
}






// =====================================================
// REGALOS PÚBLICOS
// =====================================================

export type GiftType = "virtual" | "money";

/**
 * Datos comunes disponibles para todos los regalos.
 */
export interface PublicGiftBase {
  id: string;
  gift_type: GiftType;
  created_at: string;
  gift_design: PublicGiftDesign | null;
}

/**
 * Regalo recibido que todavía permanece cerrado.
 * No contiene información del remitente ni mensaje.
 */
export interface ClosedPublicGift extends PublicGiftBase {
  is_open: false;
}

/**
 * Regalo disponible para abrir después de la
 * apertura realizada por el propietario.
 */
export interface OpenPublicGift extends PublicGiftBase {
  is_open: true;
  sender_name: string | null;
  is_anonymous: boolean;
  message: string;
}

/**
 * Unión discriminada: TypeScript puede distinguir
 * los datos disponibles según el estado del regalo.
 */
export type PublicGift =
  | ClosedPublicGift
  | OpenPublicGift;

// =====================================================
// ÁRBOL CON CONFIGURACIÓN
// =====================================================

export interface ChristmasTreeWithSettings
  extends PublicChristmasTree {
  settings: TreeSettings;
}

// =====================================================
// CREACIÓN
// =====================================================

export interface CreateTreeInput {
  ownerName: string;
  name: string;
  description?: string;
  customizations?: TreeAppearance;
}

export interface CreateTreeResponse {
  success: boolean;
  message: string;
  tree: PublicChristmasTree;
  settings: TreeSettings;
  ownerToken: string;
}

// =====================================================
// ACTUALIZACIÓN
// =====================================================

export interface UpdateTreeInput {
  name?: string;
  description?: string | null;
}

export interface UpdateTreeSettingsInput {
  allow_anonymous?: boolean;
  allow_named_gifts?: boolean;
  allow_virtual_gifts?: boolean;
  allow_money_gifts?: boolean;
  payment_instructions?: Json;
}

// =====================================================
// SESIÓN DEL PROPIETARIO
// =====================================================

export interface TreeOwnerSession {
  treeSlug: string;
  ownerToken: string;
}

// =====================================================
// CONSULTA PÚBLICA
// =====================================================

export interface PublicTreeResponse {
  success?: boolean;
  tree: PublicChristmasTree;
  settings: TreeSettings;
  gifts_opened: boolean;
  gifts: PublicGift[];
}
