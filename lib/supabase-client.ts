/**
 * Cliente de Supabase para uso en el navegador.
 *
 * Usa createClient de @supabase/supabase-js.
 * Este cliente NO maneja cookies; es para client components o navegación.
 */

import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)