import 'server-only';
import { createClient } from '@supabase/supabase-js';

// Usa la clave secreta y se salta RLS. Solo en API Routes, después de validar que el usuario es ADMIN.
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
