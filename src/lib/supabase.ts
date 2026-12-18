
import { createClient } from "@supabase/supabase-js";

// ==========================================
// VARIABLES DE ENTORNO
// ==========================================

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

const supabasePublishableKey = import.meta.env
  .VITE_SUPABASE_PUBLISHABLE_KEY;

// ==========================================
// VALIDAR CONFIGURACIÓN
// ==========================================

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    "Configuración de Supabase incompleta. Verifica tu archivo .env.local"
  );
}

// ==========================================
// CLIENTE DE SUPABASE
// ==========================================

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        "X-Application-Name": "mi-arbol-navidad",
      },
    },
  }
);
