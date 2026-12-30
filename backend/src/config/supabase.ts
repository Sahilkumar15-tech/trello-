import { createClient } from "@supabase/supabase-js";
import { env } from "./env.js";
import type { Database, TypedSupabaseClient } from "../types/index.js";

const clientAuthOptions = {
  persistSession: false,
  autoRefreshToken: false,
  detectSessionInUrl: false,
};

/**
 * Unauthenticated client used only to verify an incoming bearer token.
 */
export function createAuthVerificationClient(): TypedSupabaseClient {
  return createClient<Database>(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    auth: clientAuthOptions,
  });
}

/**
 * Per-request client scoped to a single user's JWT so Postgres Row Level
 * Security enforces ownership on every query. Never reuse across requests.
 */
export function createAuthenticatedClient(
  accessToken: string,
): TypedSupabaseClient {
  return createClient<Database>(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    auth: clientAuthOptions,
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
