/**
 * Cliente de Supabase para uso en el navegador.
 *
 * Usa createClient de @supabase/supabase-js.
 * Este cliente NO maneja cookies; es para client components o navegación.
 */

import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export function createClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}

export const supabase = createClient();