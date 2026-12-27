/// <reference types="deno" />
import { createClient } from "@supabase/supabase-js";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type GiftType = 'virtual' | 'money';

function jsonResponse(
  data: unknown,
  status = 200,
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', {
      headers: corsHeaders,
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse(
      { error: 'Método no permitido.' },
      405,
    );
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get(
      'SUPABASE_SERVICE_ROLE_KEY',
    );

    if (!supabaseUrl || !serviceRoleKey) {
      console.error('Falta configuración interna de Supabase.');

      return jsonResponse(
        { error: 'Error de configuración del servidor.' },
        500,
      );
    }

    const body = await request.json();

    const slug =
      typeof body.slug === 'string'
        ? body.slug.trim().toLowerCase()
        : '';

    const giftType = body.giftType as GiftType;

    const isAnonymous =
      typeof body.isAnonymous === 'boolean'
        ? body.isAnonymous
        : false;

    const senderName =
      typeof body.senderName === 'string'
        ? body.senderName.trim()
        : '';

    const message =
      typeof body.message === 'string'
        ? body.message.trim()
        : '';

    const giftDesignId =
      typeof body.giftDesignId === 'string'
        ? body.giftDesignId.trim()
        : null;

    // -------------------------------------------------
    // VALIDACIONES DE ENTRADA
    // -------------------------------------------------

    if (!slug || slug.length > 80) {
      return jsonResponse(
        { error: 'El identificador del árbol no es válido.' },
        400,
      );
    }

    if (giftType !== 'virtual' && giftType !== 'money') {
      return jsonResponse(
        { error: 'El tipo de regalo no es válido.' },
        400,
      );
    }

    if (!message || message.length > 1000) {
      return jsonResponse(
        { error: 'El mensaje debe tener entre 1 y 1000 caracteres.' },
        400,
      );
    }

    if (!isAnonymous && (!senderName || senderName.length > 100)) {
      return jsonResponse(
        { error: 'El nombre debe tener entre 1 y 100 caracteres.' },
        400,
      );
    }

    if (isAnonymous && senderName) {
      return jsonResponse(
        { error: 'Los regalos anónimos no deben incluir un nombre.' },
        400,
      );
    }

    // -------------------------------------------------
    // CONEXIÓN SEGURA CON SUPABASE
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
    // BUSCAR ÁRBOL
    // -------------------------------------------------

    const { data: tree, error: treeError } = await supabase
      .from('trees')
      .select('id, status')
      .eq('slug', slug)
      .maybeSingle();

    if (treeError) {
      console.error('Error consultando árbol:', treeError.code);

      return jsonResponse(
        { error: 'No fue posible consultar el árbol.' },
        500,
      );
    }

    if (!tree || tree.status !== 'active') {
      return jsonResponse(
        { error: 'El árbol no existe o no está disponible.' },
        404,
      );
    }

    // -------------------------------------------------
    // CONSULTAR CONFIGURACIÓN
    // -------------------------------------------------

    const { data: settings, error: settingsError } =
      await supabase
        .from('tree_settings')
        .select(`
          allow_anonymous,
          allow_named_gifts,
          allow_virtual_gifts,
          allow_money_gifts
        `)
        .eq('tree_id', tree.id)
        .single();

    if (settingsError || !settings) {
      console.error(
        'Error consultando configuración:',
        settingsError?.code,
      );

      return jsonResponse(
        { error: 'No fue posible consultar la configuración del árbol.' },
        500,
      );
    }

    if (isAnonymous && !settings.allow_anonymous) {
      return jsonResponse(
        { error: 'Este árbol no permite regalos anónimos.' },
        403,
      );
    }

    if (!isAnonymous && !settings.allow_named_gifts) {
      return jsonResponse(
        { error: 'Este árbol no permite regalos identificados.' },
        403,
      );
    }

    if (
      giftType === 'virtual' &&
      !settings.allow_virtual_gifts
    ) {
      return jsonResponse(
        { error: 'Este árbol no permite regalos virtuales.' },
        403,
      );
    }

    if (
      giftType === 'money' &&
      !settings.allow_money_gifts
    ) {
      return jsonResponse(
        { error: 'Este árbol no permite regalos económicos.' },
        403,
      );
    }

    // -------------------------------------------------
    // VALIDAR DISEÑO, SI SE PROPORCIONÓ
    // -------------------------------------------------

    if (giftDesignId) {
      const { data: design, error: designError } =
        await supabase
          .from('gift_designs')
          .select('id')
          .eq('id', giftDesignId)
          .eq('is_active', true)
          .maybeSingle();

      if (designError) {
        console.error(
          'Error consultando diseño:',
          designError.code,
        );

        return jsonResponse(
          { error: 'No fue posible validar el diseño.' },
          500,
        );
      }

      if (!design) {
        return jsonResponse(
          { error: 'El diseño seleccionado no está disponible.' },
          400,
        );
      }
    }

    // -------------------------------------------------
    // REGISTRAR REGALO
    // -------------------------------------------------

    const giftStatus =
      giftType === 'virtual'
        ? 'received'
        : 'pending';

    const { data: gift, error: giftError } =
      await supabase
        .from('gifts')
        .insert({
          tree_id: tree.id,
          gift_design_id: giftDesignId || null,
          gift_type: giftType,
          sender_name: isAnonymous ? null : senderName,
          is_anonymous: isAnonymous,
          message,
          status: giftStatus,
        })
        .select('id, gift_type, status, created_at')
        .single();

    if (giftError) {
      console.error(
        'Error registrando regalo:',
        giftError.code,
      );

      return jsonResponse(
        {
          error: 'No fue posible registrar el regalo.',
        },
        500,
      );
    }

    // -------------------------------------------------
    // RESPUESTA
    // -------------------------------------------------

    return jsonResponse({
      success: true,
      message:
        giftType === 'virtual'
          ? 'Tu regalo virtual fue enviado correctamente.'
          : 'Tu regalo fue registrado. Falta completar el pago.',

      gift,

      requiresPayment: giftType === 'money',
    }, 201);

  } catch (error) {
    console.error(
      'Error inesperado en send-gift:',
      error instanceof Error
        ? error.message
        : 'Error desconocido',
    );

    return jsonResponse(
      { error: 'Ocurrió un error inesperado.' },
      500,
    );
  }
});
