import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLive } from "./supabase/env";
import { getSupabaseContext } from "./supabase/context";
import type { Role, Session } from "./types";

export const ROLE_COOKIE = "qrew_role";
export const DEMO_CUSTOMER_ID = "demo-customer";
export const DEMO_PROVIDER_ID = "p1";

export const getSession = cache(async (): Promise<Session> => {
  if (!isLive()) {
    // Demo: no sign-in. The role cookie switches between the customer and the sample vendor.
    const jar = await cookies();
    const role: Role = jar.get(ROLE_COOKIE)?.value === "vendor" ? "vendor" : "customer";
    return { mode: "demo", role, customerId: DEMO_CUSTOMER_ID, providerId: DEMO_PROVIDER_ID, email: null, fullName: "" };
  }

  const { supabase, userId, email } = await getSupabaseContext();
  if (!userId) return { mode: "live", role: "guest", customerId: "", providerId: null, email: null, fullName: "" };

  const [{ data: profile }, { data: provider }] = await Promise.all([
    supabase.from("profiles").select("full_name, role").eq("id", userId).maybeSingle(),
    supabase.from("providers").select("id").eq("owner_id", userId).maybeSingle(),
  ]);
  return {
    mode: "live",
    role: profile?.role === "vendor" ? "vendor" : "customer",
    customerId: userId,
    providerId: provider?.id ?? null,
    email,
    fullName: profile?.full_name ?? "",
  };
});

/** For pages that need a signed-in user. Guests go to the login page and come back afterwards. */
export async function requireUser(next: string): Promise<Session> {
  const s = await getSession();
  if (s.role === "guest") redirect(`/login?next=${encodeURIComponent(next)}`);
  return s;
}

/** For vendor pages. A vendor without a provider profile is sent to create one. */
export async function requireVendor(next: string): Promise<Session & { providerId: string }> {
  const s = await requireUser(next);
  if (s.role !== "vendor") redirect("/account");
  if (!s.providerId) redirect("/onboarding");
  return s as Session & { providerId: string };
}
