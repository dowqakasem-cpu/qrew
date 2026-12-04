import type { SupabaseEnv } from "@supabase/server";

/** Public values: safe in the browser. Set them in .env.local and on Vercel. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Live mode when both public values are set; otherwise the app runs on demo data. */
export function isLive() {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}

export function nextEnv(): Partial<SupabaseEnv> {
  const secret = process.env.SUPABASE_SECRET_KEY;
  return {
    url: SUPABASE_URL,
    publishableKeys: { default: SUPABASE_PUBLISHABLE_KEY },
    secretKeys: secret ? { default: secret } : {},
  };
}
