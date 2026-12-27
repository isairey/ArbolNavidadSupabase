
import { supabase } from "../../../lib/supabase";

import type {
  Gift,
  GiftType,
} from "../../../types/gift.types";

export interface SendGiftInput {
  slug: string;
  giftType: GiftType;
  isAnonymous: boolean;
  senderName?: string;
  message: string;
  giftDesignId?: string | null;
}

export interface SendGiftResponse {
  success: boolean;
  message: string;
  gift: Gift;
  requiresPayment: boolean;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Ocurrió un error al enviar el regalo.";
}

/**
 * Envía un regalo mediante la Edge Function send-gift.
 *
 * La función del servidor valida el árbol, sus permisos
 * y registra el regalo de forma segura.
 */
export async function sendGift(
  input: SendGiftInput
): Promise<SendGiftResponse> {
  const slug = input.slug.trim().toLowerCase();
  const message = input.message.trim();
  const senderName = input.senderName?.trim() ?? "";

  if (!slug || slug.length > 80) {
    throw new Error("El identificador del árbol no es válido.");
  }

  if (input.giftType !== "virtual" && input.giftType !== "money") {
    throw new Error("El tipo de regalo no es válido.");
  }

  if (!message || message.length > 1000) {
    throw new Error(
      "El mensaje debe tener entre 1 y 1000 caracteres."
    );
  }

  if (input.isAnonymous && senderName) {
    throw new Error(
      "Los regalos anónimos no deben incluir un nombre."
    );
  }

  if (!input.isAnonymous && (!senderName || senderName.length > 100)) {
    throw new Error(
      "El nombre debe tener entre 1 y 100 caracteres."
    );
  }

  // Los pagos permanecen deshabilitados hasta implementar
  // y configurar el proveedor de pagos.
  if (input.giftType === "money") {
    throw new Error(
      "Los regalos económicos estarán disponibles próximamente."
    );
  }

  const { data, error } = await supabase.functions.invoke(
    "send-gift",
    {
      body: {
        slug,
        giftType: input.giftType,
        isAnonymous: input.isAnonymous,
        senderName: input.isAnonymous ? "" : senderName,
        message,
        giftDesignId: input.giftDesignId || null,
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

  if (!data.success || !data.gift) {
    throw new Error(
      typeof data.error === "string"
        ? data.error
        : "No fue posible registrar el regalo."
    );
  }

  return data as SendGiftResponse;
}
