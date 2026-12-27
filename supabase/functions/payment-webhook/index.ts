
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Content-Type": "application/json",
};

function jsonResponse(
  data: unknown,
  status = 200,
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: corsHeaders,
  });
}

function safeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) return false;

  let result = 0;

  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

async function verifySignature(
  signatureHeader: string | null,
  requestId: string | null,
  dataId: string,
  secret: string,
): Promise<boolean> {
  if (!signatureHeader || !requestId || !dataId) {
    return false;
  }

  const parts: Record<string, string> = {};

  for (const part of signatureHeader.split(",")) {
    const [key, ...values] = part.trim().split("=");

    if (key && values.length) {
      parts[key] = values.join("=");
    }
  }

  const timestamp = parts.ts;
  const receivedHash = parts.v1;

  if (!timestamp || !receivedHash) {
    return false;
  }

  const manifest =
    `id:${dataId};request-id:${requestId};ts:${timestamp};`;

  const encoder = new TextEncoder();

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    {
      name: "HMAC",
      hash: "SHA-256",
    },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    cryptoKey,
    encoder.encode(manifest),
  );

  const calculatedHash = Array.from(
    new Uint8Array(signature),
  )
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return safeCompare(
    calculatedHash.toLowerCase(),
    receivedHash.toLowerCase(),
  );
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return jsonResponse({
      error: "Método no permitido.",
    }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get(
      "SUPABASE_SERVICE_ROLE_KEY",
    );
    const mercadoPagoToken = Deno.env.get("MP_ACCESS_TOKEN");
    const webhookSecret = Deno.env.get("MP_WEBHOOK_SECRET");

    if (
      !supabaseUrl ||
      !serviceRoleKey ||
      !mercadoPagoToken ||
      !webhookSecret
    ) {
      console.error("Falta configuración del webhook.");

      return jsonResponse({
        error: "Configuración incompleta.",
      }, 500);
    }

    // 1. Leer notificación.
    const body = await req.json();

    const url = new URL(req.url);

    const dataId =
      url.searchParams.get("data.id") ||
      body?.data?.id?.toString();

    const eventType =
      url.searchParams.get("type") ||
      body?.type;

    if (!dataId || eventType !== "payment") {
      return jsonResponse({
        received: true,
        ignored: true,
      });
    }

    // 2. Verificar firma de Mercado Pago.
    const signatureValid = await verifySignature(
      req.headers.get("x-signature"),
      req.headers.get("x-request-id"),
      dataId,
      webhookSecret,
    );

    if (!signatureValid) {
      console.warn("Firma de webhook inválida.");

      return jsonResponse({
        error: "Firma no válida.",
      }, 401);
    }

    // 3. Consultar el pago directamente con Mercado Pago.
    const mercadoPagoResponse = await fetch(
      `https://api.mercadopago.com/v1/payments/${encodeURIComponent(dataId)}`,
      {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${mercadoPagoToken}`,
        },
      },
    );

    if (!mercadoPagoResponse.ok) {
      console.error(
        "No se pudo consultar el pago:",
        mercadoPagoResponse.status,
      );

      return jsonResponse({
        error: "No fue posible verificar el pago.",
      }, 502);
    }

    const verifiedPayment = await mercadoPagoResponse.json();

    // 4. Buscar registro interno usando external_reference.
    const paymentId = verifiedPayment.external_reference;

    if (!paymentId) {
      return jsonResponse({
        error: "El pago no tiene referencia interna.",
      }, 400);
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

    const { data: payment, error: paymentError } =
      await supabase
        .from("payments")
        .select(
          "id, gift_id, tree_id, amount, status, payment_method, provider_payment_id",
        )
        .eq("id", paymentId)
        .maybeSingle();

    if (paymentError) throw paymentError;

    if (!payment) {
      return jsonResponse({
        error: "No existe el registro del pago.",
      }, 404);
    }

    // 5. Comprobar que corresponde a Mercado Pago.
    if (payment.payment_method !== "mercado_pago") {
      return jsonResponse({
        error: "Método de pago incorrecto.",
      }, 400);
    }

    // 6. Verificar importe, moneda y referencia.
    const paidAmountCents = Math.round(
      Number(verifiedPayment.transaction_amount) * 100,
    );

    if (
      verifiedPayment.external_reference !== payment.id ||
      paidAmountCents !== payment.amount ||
      verifiedPayment.currency_id !== "MXN"
    ) {
      console.error("Los datos del pago no coinciden.");

      return jsonResponse({
        error: "Los datos del pago no coinciden.",
      }, 400);
    }

    // No acreditar pagos pendientes, rechazados o cancelados.
    if (verifiedPayment.status !== "approved") {
      return jsonResponse({
        received: true,
        processed: false,
        paymentStatus: verifiedPayment.status,
      });
    }

    const providerPaymentId = String(verifiedPayment.id);

    // 7. Protección básica contra notificaciones repetidas.
    if (payment.status === "paid") {
      if (payment.provider_payment_id !== providerPaymentId) {
        return jsonResponse({
          error: "El pago ya fue asociado a otra transacción.",
        }, 409);
      }
    } else {
      if (payment.status !== "pending") {
        return jsonResponse({
          error: "El registro del pago no está pendiente.",
        }, 409);
      }

      // 8. Marcar pago como acreditado.
      const { data: updatedPayment, error: updateError } =
        await supabase
          .from("payments")
          .update({
            status: "paid",
            provider_payment_id: providerPaymentId,
            verified_at: new Date().toISOString(),
          })
          .eq("id", payment.id)
          .eq("status", "pending")
          .is("provider_payment_id", null)
          .select("id")
          .maybeSingle();

      if (updateError) throw updateError;

      if (!updatedPayment) {
        // Otra notificación pudo procesarlo simultáneamente.
        const { data: currentPayment, error: currentError } =
          await supabase
            .from("payments")
            .select("status, provider_payment_id")
            .eq("id", payment.id)
            .maybeSingle();

        if (currentError) throw currentError;

        if (
          currentPayment?.status !== "paid" ||
          currentPayment.provider_payment_id !== providerPaymentId
        ) {
          return jsonResponse({
            error: "No fue posible confirmar el registro del pago.",
          }, 409);
        }
      }
    }

    // 9. Liberar el regalo después de acreditar el pago.
    const { error: giftError } = await supabase
      .from("gifts")
      .update({
        status: "received",
      })
      .eq("id", payment.gift_id)
      .eq("tree_id", payment.tree_id)
      .eq("gift_type", "money")
      .eq("status", "pending");

    if (giftError) {
      console.error(
        "El pago fue acreditado, pero no se pudo actualizar el regalo.",
        giftError,
      );

      // Mercado Pago podrá reenviar la notificación.
      return jsonResponse({
        error: "No se pudo actualizar el regalo.",
      }, 500);
    }

    return jsonResponse({
      success: true,
      message: "Pago verificado y regalo actualizado.",
    });
  } catch (error) {
    console.error("payment-webhook:", error);

    return jsonResponse({
      error: "Error al procesar la notificación.",
    }, 500);
  }
});
