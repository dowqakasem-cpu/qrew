"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isCategorySlug, BUDGETS } from "@/lib/catalog";
import * as db from "@/lib/data";
import { getSession, ROLE_COOKIE } from "@/lib/session";
import type { Budget } from "@/lib/types";

export type FormState = { error?: string };

export async function setRole(formData: FormData) {
  const role = formData.get("role") === "vendor" ? "vendor" : "customer";
  const jar = await cookies();
  jar.set(ROLE_COOKIE, role, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  redirect(role === "vendor" ? "/dashboard" : "/");
}

export async function createRequestAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await getSession();
  const categories = formData.getAll("categories").map(String).filter(isCategorySlug);
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim() || "الدوحة";
  const date = String(formData.get("date") ?? "");
  const budgetRaw = String(formData.get("budget") ?? "medium");
  const budget: Budget = BUDGETS.some((b) => b.value === budgetRaw) ? (budgetRaw as Budget) : "medium";

  if (!categories.length) return { error: "اختر خدمة واحدة على الأقل." };
  if (title.length < 4) return { error: "اكتب عنواناً قصيراً للمشروع." };
  if (description.length < 10) return { error: "صف مشروعك في سطر أو سطرين على الأقل." };

  const id = await db.createRequest(session, { title, description, categories, city, date, budget });
  revalidatePath("/requests");
  redirect(`/requests/${id}`);
}

export async function acceptOfferAction(formData: FormData) {
  const session = await getSession();
  const offerId = String(formData.get("offerId"));
  const requestId = String(formData.get("requestId"));
  await db.acceptOffer(session.customerId, offerId);
  revalidatePath(`/requests/${requestId}`);
}

export async function startChatAction(formData: FormData) {
  const session = await getSession();
  const providerId = String(formData.get("providerId"));
  const requestId = formData.get("requestId") ? String(formData.get("requestId")) : undefined;
  const provider = await db.getProvider(providerId);
  if (!provider) redirect("/");
  const id = await db.getOrCreateConversation(session.customerId, providerId, requestId);
  redirect(`/messages/${id}`);
}

export async function sendMessageAction(formData: FormData) {
  const session = await getSession();
  const conversationId = String(formData.get("conversationId"));
  const text = String(formData.get("text") ?? "").trim().slice(0, 2000);
  if (!text) return;
  await db.sendMessage(session, conversationId, text);
  revalidatePath(`/messages/${conversationId}`);
}

export async function sendOfferAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await getSession();
  if (session.role !== "vendor") return { error: "انتقل إلى حساب المزود أولاً." };
  const requestId = String(formData.get("requestId"));
  const price = Number(formData.get("price"));
  const days = Number(formData.get("days"));
  const note = String(formData.get("note") ?? "").trim().slice(0, 300);
  if (!Number.isFinite(price) || price <= 0) return { error: "اكتب السعر بالريال القطري." };
  if (!Number.isInteger(days) || days <= 0) return { error: "اكتب مدة التسليم بالأيام." };
  try {
    await db.sendOffer(session.providerId, { requestId, price, days, note });
  } catch {
    return { error: "هذا الطلب لم يعد متاحاً." };
  }
  revalidatePath("/dashboard");
  return {};
}

export async function withdrawOfferAction(formData: FormData) {
  const session = await getSession();
  await db.withdrawOffer(session.providerId, String(formData.get("offerId"))).catch(() => undefined);
  revalidatePath("/dashboard");
}

export async function startVendorChatAction(formData: FormData) {
  const session = await getSession();
  const request = await db.getRequest(String(formData.get("requestId")));
  if (!request || session.role !== "vendor") redirect("/dashboard");
  const id = await db.getOrCreateConversation(request.customerId, session.providerId, request.id);
  redirect(`/messages/${id}`);
}
