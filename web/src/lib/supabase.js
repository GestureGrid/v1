import { createClient } from '@supabase/supabase-js'

// Accounts live in Supabase. The project address and public ("anon") key come from
// web/.env.local in development and from the host's settings when deployed. The
// public key is safe in the browser: the database rules (supabase/schema.sql) only
// let each person read and write their own progress.
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// Only the project's address is needed. Supabase's dashboard also shows the
// longer REST address (…supabase.co/rest/v1/); if that was pasted, drop the path.
function projectUrl(value) {
  if (!value) return null
  try {
    return new URL(value.trim()).origin
  } catch {
    console.warn('VITE_SUPABASE_URL is not a valid address; accounts are off.')
    return null
  }
}
const url = projectUrl(import.meta.env.VITE_SUPABASE_URL)

/** The Supabase client, or null when accounts aren't set up (the app then offers guest mode only). */
export const supabase = url && key ? createClient(url, key) : null
