/// <reference types="deno" />
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-signature, x-request-id",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (data: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

type MercadoPagoPayment = {
  id: number | string;
  status: string;
  external_reference: string | null;
  transaction_amount: number;
  currency_id: string;
  collector_id: number | string;
  live_mode: boolean;
};

type InternalPayment = {
  id: string;
  tree_id: string;
  gift_id: string;
  payment_method: string;
  amount: number;
  currency: string;
  status: string;
  provider_payment_id: string | null;
};

function safeCompare(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);

  if (aBytes.length !== bBytes.length) {
    return false;
  }

  let result = 0;

  for (let i = 0; i < aBytes.length; i++) {
    result |= aBytes[i] ^ bBytes[i];
  }

  return result === 0;
}

async function verifySignature(
  signatureHeader: string | null,
  requestId: string | null,
  dataId: string,
  secret: string,
): Promise<boolean> {
  if (!signatureHeader || !requestId || !dataId || !secret) {
    return false;
  }

  const parts = signatureHeader.split(",");

  let timestamp = "";
  let receivedHash = "";

  for (const part of parts) {
    const [key, ...valueParts] = part.trim().split("=");

    if (!key || valueParts.length === 0) {
      continue;
    }

    const value = valueParts.join("=");

    if (key === "ts") {
      timestamp = value;
    }

    if (key === "v1") {
      receivedHash = value;
    }
  }

  if (!timestamp || !receivedHash) {
    return false;
  }

  const manifest =
    `id:${dataId.toLowerCase()};` +
    `request-id:${requestId};` +
    `ts:${timestamp};`;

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

  const expectedHash = Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return safeCompare(expectedHash, receivedHash.toLowerCase());
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return jsonResponse(
      { error: "Método no permitido." },
      405,
    );
  }

  try {
    // =====================================================
    // 1. CONFIGURACIÓN
    // =====================================================

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SERVICE_ROLE_KEY");
    const mpAccessToken = Deno.env.get("MP_ACCESS_TOKEN");
    const mpWebhookSecret = Deno.env.get("MP_WEBHOOK_SECRET");
    const mpUserId = Deno.env.get("MP_USER_ID");
    const expectedLiveMode = Deno.env.get("MP_EXPECT_LIVE_MODE");

    if (
      !supabaseUrl ||
      !serviceRoleKey ||
      !mpAccessToken ||
      !mpWebhookSecret ||
      !mpUserId ||
      !expectedLiveMode
    ) {
      console.error("Faltan variables de entorno obligatorias.");

      return jsonResponse(
        { error: "Configuración incompleta del servidor." },
        500,
      );
    }

    if (
      expectedLiveMode !== "true" &&
      expectedLiveMode !== "false"
    ) {
      return jsonResponse(
        { error: "MP_EXPECT_LIVE_MODE debe ser true o false." },
        500,
      );
    }

    const supabase = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );

    // =====================================================
    // 2. LEER NOTIFICACIÓN
    // =====================================================

    const url = new URL(req.url);

    const dataId = url.searchParams.get("data.id");
    const eventType =
      url.searchParams.get("type") ??
      url.searchParams.get("topic");

    // Mercado Pago puede enviar notificaciones de otros eventos.
    if (eventType && eventType !== "payment") {
      return jsonResponse({
        received: true,
        ignored: true,
        reason: "Evento no relacionado con pagos.",
      });
    }

    if (!dataId || !/^\d+$/.test(dataId)) {
      return jsonResponse(
        { error: "Identificador de pago inválido." },
        400,
      );
    }

    // =====================================================
    // 3. VERIFICAR FIRMA
    // =====================================================

    const signatureHeader = req.headers.get("x-signature");
    const requestId = req.headers.get("x-request-id");

    const validSignature = await verifySignature(
      signatureHeader,
      requestId,
      dataId,
      mpWebhookSecret,
    );

    if (!validSignature) {
      console.error("Firma de Mercado Pago inválida.");

      return jsonResponse(
        { error: "Firma inválida." },
        401,
      );
    }

    // =====================================================
    // 4. CONSULTAR PAGO DIRECTAMENTE EN MERCADO PAGO
    // =====================================================

    const mpResponse = await fetch(
      `https://api.mercadopago.com/v1/payments/${encodeURIComponent(dataId)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${mpAccessToken}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(15000),
      },
    );

    if (!mpResponse.ok) {
      console.error(
        "Error consultando Mercado Pago:",
        mpResponse.status,
      );

      return jsonResponse(
        { error: "No fue posible verificar el pago." },
        502,
      );
    }

    const mpPayment =
      (await mpResponse.json()) as MercadoPagoPayment;

    // =====================================================
    // 5. VALIDAR RESPUESTA DEL PROVEEDOR
    // =====================================================

    if (String(mpPayment.id) !== dataId) {
      return jsonResponse(
        { error: "El identificador del pago no coincide." },
        400,
      );
    }

    if (String(mpPayment.collector_id) !== mpUserId) {
      console.error("El pago pertenece a otra cuenta de Mercado Pago.");

      return jsonResponse(
        { error: "La cuenta receptora no coincide." },
        403,
      );
    }

    if (mpPayment.live_mode !== (expectedLiveMode === "true")) {
      console.error("El entorno del pago no coincide con la configuración.");

      return jsonResponse(
        { error: "El entorno del pago no coincide." },
        400,
      );
    }

    if (
      !mpPayment.external_reference ||
      typeof mpPayment.external_reference !== "string"
    ) {
      return jsonResponse(
        { error: "El pago no contiene una referencia interna válida." },
        400,
      );
    }

    if (
      typeof mpPayment.transaction_amount !== "number" ||
      !Number.isFinite(mpPayment.transaction_amount) ||
      mpPayment.transaction_amount <= 0
    ) {
      return jsonResponse(
        { error: "Importe inválido en Mercado Pago." },
        400,
      );
    }

    if (mpPayment.currency_id !== "MXN") {
      return jsonResponse(
        { error: "Moneda de pago no permitida." },
        400,
      );
    }

    // =====================================================
    // 6. BUSCAR INTENTO INTERNO
    // =====================================================

    const paymentId = mpPayment.external_reference;

    const { data: internalPayment, error: paymentError } =
      await supabase
        .from("payments")
        .select(`
          id,
          tree_id,
          gift_id,
          payment_method,
          amount,
          currency,
          status,
          provider_payment_id
        `)
        .eq("id", paymentId)
        .maybeSingle<InternalPayment>();

    if (paymentError) {
      console.error(
        "Error consultando el pago interno:",
        paymentError.message,
      );

      return jsonResponse(
        { error: "No fue posible consultar el pago interno." },
        500,
      );
    }

    if (!internalPayment) {
      console.error(
        "Referencia interna no encontrada:",
        paymentId,
      );

      // No existe un intento interno que pueda vincularse.
      // Se responde 200 para evitar reintentos indefinidos.
      return jsonResponse({
        received: true,
        processed: false,
        reason: "Referencia interna no encontrada.",
      });
    }

    // =====================================================
    // 7. VALIDAR RELACIÓN E IMPORTE
    // =====================================================

    if (internalPayment.payment_method !== "mercado_pago") {
      return jsonResponse(
        { error: "El método de pago no coincide." },
        400,
      );
    }

    if (
      internalPayment.currency !== "MXN" ||
      Math.round(mpPayment.transaction_amount * 100) !==
        internalPayment.amount
    ) {
      console.error("El importe o moneda no coincide.");

      return jsonResponse(
        { error: "El importe o moneda no coincide." },
        400,
      );
    }

    // =====================================================
    // 8. IGNORAR PAGOS NO APROBADOS
    // =====================================================

    if (mpPayment.status !== "approved") {
      return jsonResponse({
        received: true,
        processed: false,
        paymentStatus: mpPayment.status,
      });
    }

    const providerPaymentId = String(mpPayment.id);

    // =====================================================
    // 9. CONFIRMAR O REGISTRAR CONCILIACIÓN
    // =====================================================

    if (internalPayment.status === "pending") {
      const { data, error } = await supabase.rpc(
        "confirm_mercado_pago_payment",
        {
          p_payment_id: internalPayment.id,
          p_provider_payment_id: providerPaymentId,
        },
      );

      if (!error) {
        return jsonResponse({
          received: true,
          processed: true,
          reconciled: false,
          paymentId: internalPayment.id,
          providerPaymentId,
        });
      }

      console.error(
        "No se pudo confirmar el pago:",
        error.message,
      );

      // Puede haber ocurrido una transición concurrente.
      // Se vuelve a consultar el estado antes de decidir.
      const { data: refreshedPayment, error: refreshError } =
        await supabase
          .from("payments")
          .select(`
            id,
            status,
            provider_payment_id
          `)
          .eq("id", internalPayment.id)
          .maybeSingle();

      if (refreshError || !refreshedPayment) {
        return jsonResponse(
          { error: "No fue posible verificar el estado del pago." },
          500,
        );
      }

      if (
        refreshedPayment.status === "paid" &&
        refreshedPayment.provider_payment_id === providerPaymentId
      ) {
        return jsonResponse({
          received: true,
          processed: true,
          duplicate: true,
          paymentId: internalPayment.id,
        });
      }

      if (
        !["cancelled", "expired", "rejected", "paid"].includes(
          refreshedPayment.status,
        )
      ) {
        return jsonResponse(
          { error: "No se pudo confirmar el pago." },
          500,
        );
      }

      // Si cambió de estado concurrentemente, continúa al proceso
      // de conciliación sin acreditar nuevamente el regalo.
    }

    // =====================================================
    // 10. PAGOS CANCELADOS, VENCIDOS O APROBACIONES DUPLICADAS
    // =====================================================

    const { data: currentPayment, error: currentPaymentError } =
      await supabase
        .from("payments")
        .select(`
          id,
          status,
          provider_payment_id
        `)
        .eq("id", internalPayment.id)
        .maybeSingle();

    if (currentPaymentError || !currentPayment) {
      return jsonResponse(
        { error: "No fue posible verificar el estado actual." },
        500,
      );
    }

    if (
      currentPayment.status === "paid" &&
      currentPayment.provider_payment_id === providerPaymentId
    ) {
      return jsonResponse({
        received: true,
        processed: true,
        duplicate: true,
        paymentId: internalPayment.id,
      });
    }

    if (
      !["cancelled", "expired", "rejected", "paid"].includes(
        currentPayment.status,
      )
    ) {
      return jsonResponse(
        { error: "El estado del pago no permite esta operación." },
        409,
      );
    }

    const { data: reconciliation, error: reconciliationError } =
      await supabase.rpc(
        "register_late_mercado_pago_payment",
        {
          p_payment_id: internalPayment.id,
          p_provider_payment_id: providerPaymentId,
          p_amount_cents: internalPayment.amount,
          p_currency: internalPayment.currency,
        },
      );

    if (reconciliationError) {
      console.error(
        "Error registrando conciliación:",
        reconciliationError.message,
      );

      return jsonResponse(
        { error: "No fue posible registrar la conciliación." },
        500,
      );
    }

    return jsonResponse({
      received: true,
      processed: true,
      reconciled: true,
      credited: false,
      paymentId: internalPayment.id,
      providerPaymentId,
      reconciliation,
      message:
        "Pago aprobado registrado para revisión. El regalo no fue acreditado automáticamente.",
    });
  } catch (error) {
    console.error(
      "Error inesperado en payment-webhook:",
      error instanceof Error ? error.message : error,
    );

    return jsonResponse(
      { error: "Error interno procesando la notificación." },
      500,
    );
  }
});
