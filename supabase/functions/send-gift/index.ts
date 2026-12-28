
import { createClient } from "npm:@supabase/supabase-js@2";
/// <reference types="deno" />

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-application-name",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};

type GiftRequest = {
  slug?: unknown;
  giftType?: unknown;
  isAnonymous?: unknown;
  senderName?: unknown;
  message?: unknown;
  giftDesignId?: unknown;
};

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

function isValidUUID(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

Deno.serve(async (request: Request) => {
  // =====================================================
  // 1. CORS Y MÉTODO HTTP
  // =====================================================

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
    // =====================================================
    // 2. CONFIGURACIÓN DE SUPABASE
    // =====================================================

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

    // =====================================================
    // 3. VALIDAR CUERPO DE LA SOLICITUD
    // =====================================================

    let body: GiftRequest;

    try {
      const parsedBody: unknown = await request.json();

      if (
        typeof parsedBody !== "object" ||
        parsedBody === null ||
        Array.isArray(parsedBody)
      ) {
        return jsonResponse(
          { error: "El cuerpo de la solicitud no es válido." },
          400,
        );
      }

      body = parsedBody as GiftRequest;
    } catch {
      return jsonResponse(
        { error: "El cuerpo de la solicitud debe ser JSON válido." },
        400,
      );
    }

    // =====================================================
    // 4. NORMALIZAR DATOS
    // =====================================================

    const slug =
      typeof body.slug === "string"
        ? body.slug.trim().toLowerCase()
        : "";

    const giftType = body.giftType;

    const isAnonymous =
      typeof body.isAnonymous === "boolean"
        ? body.isAnonymous
        : false;

    const senderName =
      typeof body.senderName === "string"
        ? body.senderName.trim()
        : "";

    const message =
      typeof body.message === "string"
        ? body.message.trim()
        : "";

    const giftDesignId =
      typeof body.giftDesignId === "string"
        ? body.giftDesignId.trim()
        : null;

    // =====================================================
    // 5. VALIDACIONES DE ENTRADA
    // =====================================================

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

    if (
      giftType !== "virtual" &&
      giftType !== "money"
    ) {
      return jsonResponse(
        { error: "El tipo de regalo no es válido." },
        400,
      );
    }

    if (!message || message.length > 1000) {
      return jsonResponse(
        {
          error:
            "El mensaje debe tener entre 1 y 1000 caracteres.",
        },
        400,
      );
    }

    if (
      !isAnonymous &&
      (!senderName || senderName.length > 100)
    ) {
      return jsonResponse(
        {
          error:
            "El nombre debe tener entre 1 y 100 caracteres.",
        },
        400,
      );
    }

    if (isAnonymous && senderName) {
      return jsonResponse(
        {
          error:
            "Los regalos anónimos no deben incluir un nombre.",
        },
        400,
      );
    }

    if (
      giftDesignId !== null &&
      !isValidUUID(giftDesignId)
    ) {
      return jsonResponse(
        { error: "El diseño seleccionado no es válido." },
        400,
      );
    }

    // =====================================================
    // 6. CONEXIÓN SEGURA CON SUPABASE
    // =====================================================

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

    // =====================================================
    // 7. BUSCAR ÁRBOL
    // =====================================================

    const { data: tree, error: treeError } =
      await supabase
        .from("trees")
        .select("id, status")
        .eq("slug", slug)
        .maybeSingle();

    if (treeError) {
      console.error(
        "Error consultando árbol:",
        treeError.code,
      );

      return jsonResponse(
        { error: "No fue posible consultar el árbol." },
        500,
      );
    }

    if (!tree || tree.status !== "active") {
      return jsonResponse(
        { error: "El árbol no existe o no está disponible." },
        404,
      );
    }

    // =====================================================
    // 8. CONSULTAR CONFIGURACIÓN DEL ÁRBOL
    // =====================================================

    const { data: settings, error: settingsError } =
      await supabase
        .from("tree_settings")
        .select(`
          allow_anonymous,
          allow_named_gifts,
          allow_virtual_gifts,
          allow_money_gifts
        `)
        .eq("tree_id", tree.id)
        .maybeSingle();

    if (settingsError) {
      console.error(
        "Error consultando configuración:",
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

    if (!settings) {
      return jsonResponse(
        {
          error:
            "El árbol todavía no tiene una configuración disponible.",
        },
        409,
      );
    }

    // =====================================================
    // 9. VALIDAR PREFERENCIAS DEL PROPIETARIO
    // =====================================================

    if (
      isAnonymous &&
      !settings.allow_anonymous
    ) {
      return jsonResponse(
        {
          error:
            "Este árbol no permite regalos anónimos.",
        },
        403,
      );
    }

    if (
      !isAnonymous &&
      !settings.allow_named_gifts
    ) {
      return jsonResponse(
        {
          error:
            "Este árbol no permite regalos identificados.",
        },
        403,
      );
    }

    if (
      giftType === "virtual" &&
      !settings.allow_virtual_gifts
    ) {
      return jsonResponse(
        {
          error:
            "Este árbol no permite regalos virtuales.",
        },
        403,
      );
    }

    if (
      giftType === "money" &&
      !settings.allow_money_gifts
    ) {
      return jsonResponse(
        {
          error:
            "Este árbol no permite regalos económicos.",
        },
        403,
      );
    }

    // =====================================================
    // 10. PAGOS EN DESARROLLO
    // =====================================================

    if (giftType === "money") {
      return jsonResponse(
        {
          error:
            "Los regalos económicos estarán disponibles próximamente.",
          code: "PAYMENTS_UNDER_DEVELOPMENT",
          requiresPayment: true,
        },
        503,
      );
    }

    // =====================================================
    // 11. VALIDAR DISEÑO DEL REGALO
    // =====================================================

    if (giftDesignId) {
      const { data: design, error: designError } =
        await supabase
          .from("gift_designs")
          .select("id")
          .eq("id", giftDesignId)
          .eq("is_active", true)
          .maybeSingle();

      if (designError) {
        console.error(
          "Error consultando diseño:",
          designError.code,
        );

        return jsonResponse(
          { error: "No fue posible validar el diseño." },
          500,
        );
      }

      if (!design) {
        return jsonResponse(
          {
            error:
              "El diseño seleccionado no está disponible.",
          },
          400,
        );
      }
    }

    // =====================================================
    // 12. REGISTRAR REGALO VIRTUAL
    // =====================================================

    const { data: gift, error: giftError } =
      await supabase
        .from("gifts")
        .insert({
          tree_id: tree.id,
          gift_design_id: giftDesignId,
          gift_type: "virtual",
          sender_name: isAnonymous
            ? null
            : senderName,
          is_anonymous: isAnonymous,
          message,
          status: "received",
        })
        .select(`
          id,
          gift_type,
          status,
          created_at
        `)
        .single();

    if (giftError) {
      console.error(
        "Error registrando regalo:",
        giftError.code,
      );

      return jsonResponse(
        {
          error:
            "No fue posible registrar tu regalo. Inténtalo nuevamente.",
        },
        500,
      );
    }

    // =====================================================
    // 13. RESPUESTA
    // =====================================================

    return jsonResponse(
      {
        success: true,
        message:
          "Tu regalo virtual fue enviado correctamente.",
        gift,
        requiresPayment: false,
      },
      201,
    );
  } catch (error) {
    console.error(
      "Error inesperado en send-gift:",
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
