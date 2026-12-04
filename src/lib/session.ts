import "server-only";
import { cookies } from "next/headers";
import type { Role, Session } from "./types";

export const ROLE_COOKIE = "qrew_role";
export const DEMO_CUSTOMER_ID = "demo-customer";
export const DEMO_PROVIDER_ID = "p1";

/** Demo session: no real sign-in yet. The role cookie switches between the customer and vendor views. */
export async function getSession(): Promise<Session> {
  const jar = await cookies();
  const role: Role = jar.get(ROLE_COOKIE)?.value === "vendor" ? "vendor" : "customer";
  return { role, customerId: DEMO_CUSTOMER_ID, providerId: DEMO_PROVIDER_ID };
}
