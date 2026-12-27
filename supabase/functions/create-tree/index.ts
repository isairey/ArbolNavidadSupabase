
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const RELEASE_DATE = '2027-12-25T00:00:00-06:00';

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

function generateOwnerToken(): string {
  const bytes = new Uint8Array(32);

  crypto.getRandomValues(bytes);

  const binary = Array.from(bytes)
    .map((byte) => String.fromCharCode(byte))
    .join('');

  return btoa(binary)
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

async function hashToken(token: string): Promise<string> {
  const encoded = new TextEncoder().encode(token);

  const hash = await crypto.subtle.digest('SHA-256', encoded);

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function normalizeSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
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

    const ownerName =
      typeof body.ownerName === 'string'
        ? body.ownerName.trim()
        : '';

    const requestedSlug =
      typeof body.slug === 'string'
        ? body.slug
        : ownerName;

    const slug = normalizeSlug(requestedSlug);

    if (!ownerName || ownerName.length > 100) {
      return jsonResponse(
        { error: 'El nombre debe tener entre 1 y 100 caracteres.' },
        400,
      );
    }

    if (!slug || slug.length > 80) {
      return jsonResponse(
        { error: 'El identificador del árbol no es válido.' },
        400,
      );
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

    const ownerToken = generateOwnerToken();

    const ownerTokenHash = await hashToken(ownerToken);

    const { data: tree, error } = await supabase
      .from('trees')
      .insert({
        slug,
        owner_name: ownerName,
        owner_token_hash: ownerTokenHash,
        status: 'active',
        release_at: RELEASE_DATE,
      })
      .select(
        'id, slug, owner_name, status, release_at, created_at',
      )
      .single();

    if (error) {
      if (error.code === '23505') {
        return jsonResponse(
          { error: 'Este nombre de árbol ya está ocupado.' },
          409,
        );
      }

      console.error('Error creando árbol:', error.code);

      return jsonResponse(
        { error: 'No fue posible crear el árbol.' },
        500,
      );
    }

    return jsonResponse({
      success: true,
      message: 'Árbol creado correctamente.',

      tree,

      // Este token se muestra únicamente al crear el árbol.
      // El propietario debe guardarlo de forma segura.
      ownerToken,
    }, 201);

  } catch (error) {
    console.error(
      'Error inesperado en create-tree:',
      error instanceof Error ? error.message : 'Error desconocido',
    );

    return jsonResponse(
      { error: 'Ocurrió un error inesperado.' },
      500,
    );
  }
});
