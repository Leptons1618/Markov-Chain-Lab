/**
 * Supabase service role client for admin operations
 * This bypasses RLS policies and should only be used server-side
 */

import { createClient } from '@supabase/supabase-js'

if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL')
}

if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('SUPABASE_SERVICE_ROLE_KEY not set. Admin checks may fail.')
}

export function createServiceClient() {
  const hasServiceKey = !!process.env.SUPABASE_SERVICE_ROLE_KEY
  console.log('[createServiceClient] Has service role key:', hasServiceKey)
  
  if (!hasServiceKey) {
    console.warn('[createServiceClient] WARNING: SUPABASE_SERVICE_ROLE_KEY not set, using anon key. Admin checks will fail!')
  }
  
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}
