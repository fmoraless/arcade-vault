/**
 * Cliente de Supabase para uso en el servidor (Next.js App Router).
 *
 * Usa createServerClient de @supabase/ssr con las cookies de Next.js
 * para manejar la sesión del usuario en requests del lado del servidor.
 *
 * IMPORTANTE: Crea un NUEVO cliente para cada renderizado del servidor —
 * nunca compartas un cliente entre requests.
 */

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        async getAll() {
          const cookieStore = await cookies()
          return cookieStore.getAll()
        },
        async setAll(cookiesToSet) {
          const cookieStore = await cookies()
          for (const cookie of cookiesToSet) {
            cookieStore.set(cookie.name, cookie.value, cookie.options)
          }
        },
      },
    }
  )

  return supabase
}