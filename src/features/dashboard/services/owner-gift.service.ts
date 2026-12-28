
import { supabase } from "../../../lib/supabase";
import type { Gift } from "../../../types/gift.types";

interface GetOwnerGiftsResponse {
  success: boolean;
  gifts: Gift[];
  total: number;
}

interface GetOwnerGiftsInput {
  slug: string;
  ownerToken: string;
}

export async function getOwnerGifts({
  slug,
  ownerToken,
}: GetOwnerGiftsInput): Promise<Gift[]> {
  const normalizedSlug = slug.trim().toLowerCase();

  if (!normalizedSlug) {
    throw new Error("El identificador del árbol es obligatorio.");
  }

  if (!ownerToken || !/^[A-Za-z0-9_-]{43}$/.test(ownerToken)) {
    throw new Error("La sesión del propietario no es válida.");
  }

  const { data, error } = await supabase.functions.invoke<GetOwnerGiftsResponse>(
    "get-owner-gifts",
    {
      body: {
        slug: normalizedSlug,
        ownerToken,
      },
    }
  );

  if (error) {
    throw new Error(
      error.message || "No fue posible consultar los regalos del árbol."
    );
  }

  if (!data || data.success !== true || !Array.isArray(data.gifts)) {
    throw new Error("La respuesta del servidor no es válida.");
  }

  return data.gifts;
}
