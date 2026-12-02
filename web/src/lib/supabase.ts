import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * The one address allowed to hold the owner session. `server/src/env.ts` reads
 * the same value from OWNER_EMAIL and downgrades every other address to
 * customer, so changing this alone grants nothing.
 */
export const OWNER_EMAIL = (import.meta.env.VITE_OWNER_EMAIL ?? 'almathinatransportation@gmail.com')
  .trim()
  .toLowerCase();

const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/$/, '');
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

/**
 * The anon key is public by design: it can only do what row level security
 * allows. The service role key must never reach this file or any VITE_ variable.
 */
export const supabaseConfigured = url.length > 0 && anonKey.length > 0;

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!client) {
    if (!supabaseConfigured) throw new Error('Supabase is not configured for this build.');
    client = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storageKey: 'almathina-owner',
      },
    });
  }
  return client;
}

/** The bearer token the API verifies, or null when signed out / not configured. */
export async function accessToken(): Promise<string | null> {
  if (!supabaseConfigured) return null;
  const { data } = await supabase().auth.getSession();
  return data.session?.access_token ?? null;
}

export async function signOutOwner(): Promise<void> {
  if (!supabaseConfigured) return;
  await supabase().auth.signOut();
}
