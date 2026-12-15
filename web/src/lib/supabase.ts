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
        detectSessionInUrl: true,
        storageKey: 'almathina-owner',
      },
    });
  }
  return client;
}

const OWNER_TOKEN_KEY = 'almathina-owner-token';

export function ownerCodeToken(): string | null {
  try {
    return window.localStorage.getItem(OWNER_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setOwnerCodeToken(token: string): void {
  try {
    window.localStorage.setItem(OWNER_TOKEN_KEY, token);
  } catch {
    // Storage can be blocked in private mode. The session then lasts one page.
  }
}

export function clearOwnerCodeToken(): void {
  try {
    window.localStorage.removeItem(OWNER_TOKEN_KEY);
  } catch {
    // Nothing to clear.
  }
}

/** The bearer token the API verifies, or null when signed out / not configured. */
export async function accessToken(): Promise<string | null> {
  if (supabaseConfigured) {
    const { data } = await supabase().auth.getSession();
    if (data.session?.access_token) return data.session.access_token;
  }
  return ownerCodeToken();
}

/**
 * Starts the Google sign in. The browser leaves for Google and comes back to
 * `redirectTo` with a session; `detectSessionInUrl` exchanges it. Returns an
 * error message, or null when the browser was redirected.
 */
export async function signInWithGoogle(redirectTo: string): Promise<string | null> {
  if (!supabaseConfigured) return 'Supabase is not configured for this build.';
  const { error } = await supabase().auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, queryParams: { prompt: 'select_account' } },
  });
  return error ? error.message : null;
}

export async function signOutOwner(): Promise<void> {
  clearOwnerCodeToken();
  if (!supabaseConfigured) return;
  await supabase().auth.signOut();
}
