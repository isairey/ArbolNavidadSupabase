
/// <reference types="deno" />

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-application-name",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};

interface PublicTreeRequest {
  slug?: unknown;
}

interface GiftDesignData {
  name: string | null;
  image_url: string | null;
  color: string | null;
  ribbon: string | null;
  shape: string | null;
  texture: string | null;
}

interface GiftData {
  id: string;
  gift_type: string;
  sender_name: string | null;
  is_anonymous: boolean;
  message: string;
  created_at: string;
  gift_design: GiftDesignData | GiftDesignData[] | null;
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
// EDGE FUNCTION: GET PUBLIC TREE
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
    // 3. VALIDAR SOLICITUD
    // -------------------------------------------------

    let body: PublicTreeRequest;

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

      body = parsed as PublicTreeRequest;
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
    // 5. CONEXIÓN PRIVILEGIADA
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
    // 6. OBTENER ÁRBOL ACTIVO
    // -------------------------------------------------

    const { data: treeData, error: treeError } =
      await supabase
        .from("trees")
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
        .eq("slug", slug)
        .eq("status", "active")
        .maybeSingle();

    if (treeError) {
      console.error(
        "Error consultando árbol público:",
        treeError.code,
      );

      return jsonResponse(
        { error: "No fue posible consultar el árbol." },
        500,
      );
    }

    if (!treeData) {
      return jsonResponse(
        {
          error: "El árbol no existe o no está disponible.",
          code: "TREE_NOT_FOUND",
        },
        404,
      );
    }

    // -------------------------------------------------
    // 7. OBTENER CONFIGURACIÓN PÚBLICA
    // -------------------------------------------------

    const { data: settingsData, error: settingsError } =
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
          created_at,
          updated_at
        `)
        .eq("tree_id", treeData.id)
        .maybeSingle();

    if (settingsError) {
      console.error(
        "Error consultando configuración pública:",
        settingsError.code,
      );

      return jsonResponse(
        {
          error:
            "No fue posible consultar la configuración del árbol.",
        },
        500,
      );
    }

    if (!settingsData) {
      return jsonResponse(
        {
          error:
            "No fue posible encontrar la configuración del árbol.",
        },
        500,
      );
    }

    // -------------------------------------------------
    // 8. RECUPERAR PERSONALIZACIÓN
    // -------------------------------------------------

    const customizations =
      settingsData.customizations &&
      typeof settingsData.customizations === "object" &&
      !Array.isArray(settingsData.customizations)
        ? settingsData.customizations as Record<string, unknown>
        : {};

    const name =
      typeof customizations.name === "string"
        ? customizations.name
        : treeData.owner_name;

    const description =
      typeof customizations.description === "string"
        ? customizations.description
        : null;

    // -------------------------------------------------
    // 9. OBTENER REGALOS VIRTUALES RECIBIDOS
    // -------------------------------------------------

    const giftsOpen = Boolean(treeData.gifts_opened_at);

    const { data: giftsData, error: giftsError } =
      await supabase
        .from("gifts")
        .select(`
          id,
          gift_type,
          sender_name,
          is_anonymous,
          message,
          created_at,
          gift_design:gift_designs (
            name,
            image_url,
            color,
            ribbon,
            shape,
            texture
          )
        `)
        .eq("tree_id", treeData.id)
        .eq("gift_type", "virtual")
        .eq("status", "received")
        .order("created_at", { ascending: false });

    if (giftsError) {
      console.error(
        "Error consultando regalos públicos:",
        giftsError.code,
      );

      return jsonResponse(
        { error: "No fue posible consultar los regalos." },
        500,
      );
    }

    // -------------------------------------------------
    // 10. CONSTRUIR DATOS PÚBLICOS SEGUROS
    // -------------------------------------------------

    const gifts = ((giftsData ?? []) as GiftData[]).map(
      (gift) => {
        const giftDesign = Array.isArray(gift.gift_design)
          ? gift.gift_design[0] ?? null
          : gift.gift_design;

        const publicGift: Record<string, unknown> = {
          id: gift.id,
          gift_type: "virtual",
          created_at: gift.created_at,
          gift_design: giftDesign,
          is_open: giftsOpen,
        };

        // El contenido privado solo se entrega después
        // de que el propietario haya abierto los regalos.
        if (giftsOpen) {
          publicGift.is_anonymous = gift.is_anonymous;

          publicGift.sender_name = gift.is_anonymous
            ? null
            : gift.sender_name;

          publicGift.message = gift.message;
        }

        return publicGift;
      },
    );

    // -------------------------------------------------
    // 11. CONSTRUIR RESPUESTA PÚBLICA
    // -------------------------------------------------

    const tree = {
      ...treeData,
      name,
      description,
    };

    const settings = {
      ...settingsData,

      // No exponemos instrucciones privadas de pago.
      payment_instructions: {},
    };

    // -------------------------------------------------
    // 12. RESPONDER
    // -------------------------------------------------

    return jsonResponse({
      success: true,
      tree,
      settings,
      gifts_opened: giftsOpen,
      gifts,
    });
  } catch (error) {
    console.error(
      "Error inesperado en get-public-tree:",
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
