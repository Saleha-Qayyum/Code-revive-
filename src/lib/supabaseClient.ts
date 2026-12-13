/**
 * Supabase client for the browser.
 *
 * Only the two *publishable* values are read here, and both come from the
 * project's Environment settings as VITE_-prefixed variables (Vite only exposes
 * VITE_-prefixed values to browser code). No secret ever reaches this bundle —
 * the Sandcovery and Gemini keys live as Edge Function secrets and are read,
 * server-side only, inside `recover-function`.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** True when both public values are present in this build. */
export const isSupabaseConfigured = Boolean(url && anonKey);

export const MISSING_CONFIG_MESSAGE =
  "This build isn't connected to Supabase yet, so it can't reach the recover service. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Environment settings, then reload.";

let cached: SupabaseClient | null = null;

/**
 * Lazily creates the client so an unconfigured build degrades to a readable
 * message instead of throwing while the module graph is still loading.
 */
export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) throw new Error(MISSING_CONFIG_MESSAGE);
  if (!cached) {
    cached = createClient(url as string, anonKey as string, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cached;
}
