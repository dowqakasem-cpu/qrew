import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { createServerClient } from "@supabase/ssr";
import { createContextClient, verifyCredentials } from "@supabase/server/core";
import type { SupabaseEnv } from "@supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { nextEnv, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";

let cachedJwks: SupabaseEnv["jwks"] = null;

async function getJwks(): Promise<SupabaseEnv["jwks"]> {
  if (cachedJwks) return cachedJwks;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/.well-known/jwks.json`);
    if (!res.ok) return null;
    cachedJwks = await res.json();
    return cachedJwks;
  } catch {
    return null;
  }
}

/** Cookie-backed client from @supabase/ssr. Used for sign-in, sign-up and sign-out (it writes the session cookies). */
export async function createSessionClient() {
  const jar = await cookies();
  // auth-js reads the clock (token expiry), so this must run at request time, never during prerendering.
  await io();
  return createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Server Components can't write cookies; the proxy refreshes them instead.
        }
      },
    },
  });
}

export type SupabaseCtx = { supabase: SupabaseClient; userId: string | null; email: string | null };

/**
 * Per-request Supabase context.
 * @supabase/ssr reads the session cookie; @supabase/server verifies the access token against the project's JWKS
 * and builds a client scoped to that user, so every query runs under the user's RLS policies.
 * Without a valid session the client is anonymous (public catalog only).
 */
export const getSupabaseContext = cache(async (): Promise<SupabaseCtx> => {
  const env: Partial<SupabaseEnv> = { ...nextEnv() };
  const ssr = await createSessionClient();
  const {
    data: { session },
  } = await ssr.auth.getSession();
  const token = session?.access_token ?? null;

  if (token) {
    env.jwks = await getJwks();
    const { data: auth, error } = await verifyCredentials({ token, apikey: null }, { auth: "user", env });
    if (!error && auth?.token && auth.userClaims) {
      return {
        supabase: createContextClient({ auth: { token: auth.token }, env }),
        userId: auth.userClaims.id,
        email: auth.userClaims.email ?? null,
      };
    }
  }
  return { supabase: createContextClient({ env }), userId: null, email: null };
});
