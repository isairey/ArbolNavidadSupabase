/// <reference types="deno" />

import {
  createClient,
  type SupabaseClient,
} from "@supabase/supabase-js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MIN_AMOUNT_CENTS = 1000;
const MAX_AMOUNT_CENTS = 100000;

type PaymentMethod = "mercado_pago" | "bank_transfer";

interface PaymentRequest {
  slug: string;
  giftId: string;
  amount: number;
  paymentMethod: PaymentMethod;
}

interface PaymentRecord {
  id: string;
  amount: number;
  status: string;
}

function jsonResponse(
  data: unknown,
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

function normalizeAmount(value: unknown): number | null {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 10 ||
    value > 1000
  ) {
    return null;
  }

  const cents = Math.round(value * 100);

  if (
    Math.abs(value * 100 - cents) > 0.000001 ||
    cents < MIN_AMOUNT_CENTS ||
    cents > MAX_AMOUNT_CENTS
  ) {
    return null;
  }

  return cents;
}

function isValidUUID(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    .test(value);
}

async function cancelPaymentAttempt(
  supabase: SupabaseClient<any>,
  paymentId: string,
): Promise<void> {
  const { error } = await supabase
    .from("payments")
    .update({
      status: "cancelled",
    })
    .eq("id", paymentId)
    .eq("status", "pending");

  if (error) {
    console.error(
      "No fue posible cancelar el intento:",
      error,
    );
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return jsonResponse({
      error: "Método no permitido.",
    }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Configuración de Supabase incompleta.");

      return jsonResponse({
        error: "Servicio temporalmente no disponible.",
      }, 503);
    }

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
    // 1. VALIDAR SOLICITUD
    // -------------------------------------------------

    let body: PaymentRequest;

    try {
      const parsedBody: unknown = await req.json();

      if (
        typeof parsedBody !== "object" ||
        parsedBody === null ||
        Array.isArray(parsedBody)
      ) {
        return jsonResponse({
          error: "El cuerpo de la solicitud no es válido.",
        }, 400);
      }

      body = parsedBody as PaymentRequest;
    } catch {
      return jsonResponse({
        error: "El formato JSON de la solicitud no es válido.",
      }, 400);
    }

    const slug =
      typeof body.slug === "string"
        ? body.slug.trim()
        : "";

    const giftId =
      typeof body.giftId === "string"
        ? body.giftId.trim()
        : "";

    const amountCents = normalizeAmount(body.amount);

    const paymentMethod = body.paymentMethod;

    if (!slug || !giftId) {
      return jsonResponse({
        error: "Debes proporcionar el árbol y el regalo.",
      }, 400);
    }

    if (slug.length > 80 || !isValidUUID(giftId)) {
      return jsonResponse({
        error: "Los datos del árbol o del regalo no son válidos.",
      }, 400);
    }

    if (amountCents === null) {
      return jsonResponse({
        error:
          "El importe debe estar entre $10 y $1,000 MXN, con máximo dos decimales.",
      }, 400);
    }

    if (
      paymentMethod !== "mercado_pago" &&
      paymentMethod !== "bank_transfer"
    ) {
      return jsonResponse({
        error: "Método de pago no válido.",
      }, 400);
    }

    // -------------------------------------------------
    // 2. VALIDAR CONFIGURACIÓN DE MERCADO PAGO
    // -------------------------------------------------

    const mercadoPagoToken = Deno.env.get(
      "MP_ACCESS_TOKEN",
    );

    if (
      paymentMethod === "mercado_pago" &&
      !mercadoPagoToken
    ) {
      return jsonResponse({
        error: "Mercado Pago todavía no está configurado.",
      }, 503);
    }

    // -------------------------------------------------
    // 3. CONSULTAR ÁRBOL
    // -------------------------------------------------

    const { data: tree, error: treeError } = await supabase
      .from("trees")
      .select("id, status")
      .eq("slug", slug)
      .maybeSingle();

    if (treeError) {
      console.error("Error consultando árbol:", treeError);
      throw treeError;
    }

    if (!tree || tree.status !== "active") {
      return jsonResponse({
        error: "El árbol no existe o no está disponible.",
      }, 404);
    }

    // -------------------------------------------------
    // 4. CONSULTAR CONFIGURACIÓN
    // -------------------------------------------------

    const { data: settings, error: settingsError } =
      await supabase
        .from("tree_settings")
        .select(
          "allow_money_gifts, payment_instructions",
        )
        .eq("tree_id", tree.id)
        .maybeSingle();

    if (settingsError) {
      console.error(
        "Error consultando configuración:",
        settingsError,
      );

      throw settingsError;
    }

    if (!settings?.allow_money_gifts) {
      return jsonResponse({
        error: "Este árbol no acepta regalos económicos.",
      }, 403);
    }

    // -------------------------------------------------
    // 5. VALIDAR REGALO
    // -------------------------------------------------

    const { data: gift, error: giftError } = await supabase
      .from("gifts")
      .select("id, gift_type, status")
      .eq("id", giftId)
      .eq("tree_id", tree.id)
      .maybeSingle();

    if (giftError) {
      console.error("Error consultando regalo:", giftError);
      throw giftError;
    }

    if (!gift || gift.gift_type !== "money") {
      return jsonResponse({
        error: "El regalo económico no existe.",
      }, 404);
    }

    if (gift.status !== "pending") {
      return jsonResponse({
        error: "Este regalo ya no está disponible para pago.",
      }, 409);
    }

    // -------------------------------------------------
    // 6. CREAR INTENTO MEDIANTE FUNCIÓN SQL
    // -------------------------------------------------

    // Esta función:
    // - Valida el árbol.
    // - Comprueba la configuración.
    // - Bloquea el regalo.
    // - Impide pagos duplicados.
    // - Cancela intentos pendientes anteriores.
    // - Crea el nuevo intento de forma transaccional.

    const { data: paymentData, error: paymentError } =
      await supabase.rpc("create_payment_attempt", {
        p_tree_id: tree.id,
        p_gift_id: gift.id,
        p_payment_method: paymentMethod,
        p_amount_cents: amountCents,
      });

    if (paymentError) {
      console.error(
        "Error creando intento de pago:",
        paymentError,
      );

      const errorMessage = paymentError.message ?? "";

      if (
        errorMessage.includes("ya tiene un pago acreditado") ||
        errorMessage.includes("ya no está disponible")
      ) {
        return jsonResponse({
          error: errorMessage,
        }, 409);
      }

      if (
        errorMessage.includes("no acepta regalos económicos")
      ) {
        return jsonResponse({
          error: errorMessage,
        }, 403);
      }

      if (
        errorMessage.includes("no existe") ||
        errorMessage.includes("no es económico")
      ) {
        return jsonResponse({
          error: errorMessage,
        }, 404);
      }

      if (
        errorMessage.includes("importe") ||
        errorMessage.includes("Método de pago")
      ) {
        return jsonResponse({
          error: errorMessage,
        }, 400);
      }

      throw paymentError;
    }

    if (
      !paymentData ||
      typeof paymentData !== "object" ||
      !("id" in paymentData) ||
      !("amount" in paymentData) ||
      !("status" in paymentData)
    ) {
      console.error(
        "Respuesta inesperada de create_payment_attempt:",
        paymentData,
      );

      throw new Error(
        "No fue posible recuperar el intento de pago.",
      );
    }

    const payment = paymentData as PaymentRecord;

    // -------------------------------------------------
    // 7. PREPARAR TRANSFERENCIA BANCARIA
    // -------------------------------------------------

    if (paymentMethod === "bank_transfer") {
      return jsonResponse({
        success: true,
        payment: {
          id: payment.id,
          amount: payment.amount / 100,
          currency: "MXN",
          status: payment.status,
          method: paymentMethod,
        },
        instructions: settings.payment_instructions,
        message:
          "Realiza la transferencia y sigue las instrucciones para enviar tu comprobante.",
      });
    }

    // -------------------------------------------------
    // 8. CREAR PREFERENCIA DE MERCADO PAGO
    // -------------------------------------------------

    const webhookUrl =
      `${supabaseUrl}/functions/v1/payment-webhook`;

    let preferenceResponse: Response;

    try {
      preferenceResponse = await fetch(
        "https://api.mercadopago.com/checkout/preferences",
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${mercadoPagoToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            items: [
              {
                id: payment.id,
                title: "Regalo económico - Mi Árbol de Navidad",
                quantity: 1,
                currency_id: "MXN",
                unit_price: payment.amount / 100,
              },
            ],
            external_reference: payment.id,
            notification_url: webhookUrl,
          }),
          signal: AbortSignal.timeout(20000),
        },
      );
    } catch (error) {
      // No cancelamos automáticamente aquí:
      // un error de red puede ocurrir después de que
      // Mercado Pago haya recibido la solicitud.

      console.error(
        "Error de comunicación con Mercado Pago:",
        error,
      );

      return jsonResponse({
        error:
          "No fue posible confirmar la creación del enlace de pago. Intenta nuevamente.",
        paymentId: payment.id,
      }, 502);
    }

    let preference: {
      id?: string;
      init_point?: string;
      sandbox_init_point?: string;
      message?: string;
    };

    try {
      preference = await preferenceResponse.json();
    } catch {
      preference = {};
    }

    if (
      !preferenceResponse.ok ||
      typeof preference.init_point !== "string" ||
      !preference.init_point
    ) {
      console.error(
        "Error de Mercado Pago:",
        preference,
      );

      // La respuesta fue recibida, pero no se pudo
      // generar una preferencia utilizable.
      await cancelPaymentAttempt(
        supabase,
        payment.id,
      );

      return jsonResponse({
        error: "No fue posible generar el enlace de pago.",
      }, 502);
    }

    // -------------------------------------------------
    // 9. RESPUESTA EXITOSA
    // -------------------------------------------------

    return jsonResponse({
      success: true,
      payment: {
        id: payment.id,
        amount: payment.amount / 100,
        currency: "MXN",
        status: payment.status,
        method: paymentMethod,
      },
      checkoutUrl: preference.init_point,
      message: "Pago creado correctamente.",
    });
  } catch (error) {
    console.error("create-payment:", error);

    return jsonResponse({
      error: "Ocurrió un error al crear el pago.",
    }, 500);
  }
});
