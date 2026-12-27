
import { createClient } from "npm:@supabase/supabase-js@2";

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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Método no permitido." }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("Configuración de Supabase incompleta.");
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

    const body = await req.json() as PaymentRequest;

    const slug = body.slug?.trim();
    const giftId = body.giftId?.trim();
    const amountCents = normalizeAmount(body.amount);
    const paymentMethod = body.paymentMethod;

    if (!slug || !giftId) {
      return jsonResponse({
        error: "Debes proporcionar el árbol y el regalo.",
      }, 400);
    }

    if (!amountCents) {
      return jsonResponse({
        error: "El importe debe estar entre $10 y $1,000 MXN, con máximo dos decimales.",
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

    // 1. Consultar árbol.
    const { data: tree, error: treeError } = await supabase
      .from("trees")
      .select("id, status")
      .eq("slug", slug)
      .maybeSingle();

    if (treeError) throw treeError;

    if (!tree || tree.status !== "active") {
      return jsonResponse({
        error: "El árbol no existe o no está disponible.",
      }, 404);
    }

    // 2. Consultar configuración.
    const { data: settings, error: settingsError } = await supabase
      .from("tree_settings")
      .select(
        "allow_money_gifts, payment_instructions",
      )
      .eq("tree_id", tree.id)
      .maybeSingle();

    if (settingsError) throw settingsError;

    if (!settings?.allow_money_gifts) {
      return jsonResponse({
        error: "Este árbol no acepta regalos económicos.",
      }, 403);
    }

    // 3. Comprobar que el regalo pertenece al árbol.
    const { data: gift, error: giftError } = await supabase
      .from("gifts")
      .select("id, tree_id, gift_type, status")
      .eq("id", giftId)
      .eq("tree_id", tree.id)
      .maybeSingle();

    if (giftError) throw giftError;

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

    // 4. Validar disponibilidad de Mercado Pago.
    const mercadoPagoToken = Deno.env.get("MP_ACCESS_TOKEN");

    if (
      paymentMethod === "mercado_pago" &&
      !mercadoPagoToken
    ) {
      return jsonResponse({
        error: "Mercado Pago todavía no está configurado.",
      }, 503);
    }

    // 5. Crear registro pendiente.
    const { data: payment, error: paymentError } = await supabase
      .from("payments")
      .insert({
        tree_id: tree.id,
        gift_id: gift.id,
        payment_method: paymentMethod,
        amount: amountCents,
        status: "pending",
      })
      .select("id, amount, status")
      .single();

    if (paymentError) throw paymentError;

    // 6. Preparar transferencia bancaria.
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

    // 7. Crear preferencia de Mercado Pago.
    const webhookUrl =
      `${supabaseUrl}/functions/v1/payment-webhook`;

    const preferenceResponse = await fetch(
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
              unit_price: amountCents / 100,
            },
          ],
          external_reference: payment.id,
          notification_url: webhookUrl,
        }),
      },
    );

    const preference = await preferenceResponse.json();

    if (
      !preferenceResponse.ok ||
      !preference.init_point
    ) {
      // Eliminar el registro si Mercado Pago no pudo
      // generar el enlace de pago.
      await supabase
        .from("payments")
        .delete()
        .eq("id", payment.id)
        .eq("status", "pending");

      console.error(
        "Error de Mercado Pago:",
        preference,
      );

      return jsonResponse({
        error: "No fue posible generar el enlace de pago.",
      }, 502);
    }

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
