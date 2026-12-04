"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isCategorySlug, BUDGETS, CITIES, CATEGORY_MAP } from "@/lib/catalog";
import * as db from "@/lib/data";
import { getSession, requireUser, requireVendor, ROLE_COOKIE } from "@/lib/session";
import { createSessionClient } from "@/lib/supabase/context";
import { isLive } from "@/lib/supabase/env";
import type { Budget } from "@/lib/types";

export type FormState = { error?: string; notice?: string };

/** Only same-site paths, so a crafted ?next= can't send people elsewhere. */
function safeNext(raw: FormDataEntryValue | null, fallback = "/") {
  const v = String(raw ?? "");
  return v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : fallback;
}

/* ---------- Demo role switch ---------- */

export async function setRole(formData: FormData) {
  if (isLive()) redirect("/account");
  const role = formData.get("role") === "vendor" ? "vendor" : "customer";
  const jar = await cookies();
  jar.set(ROLE_COOKIE, role, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  redirect(role === "vendor" ? "/dashboard" : "/");
}

/* ---------- Auth (live mode) ---------- */

const AUTH_ERRORS: Record<string, string> = {
  invalid_credentials: "البريد أو كلمة المرور غير صحيحة.",
  email_not_confirmed: "أكّد بريدك الإلكتروني أولاً من الرسالة التي وصلتك.",
  user_already_exists: "هذا البريد مسجّل مسبقاً. سجّل الدخول بدلاً من ذلك.",
  email_exists: "هذا البريد مسجّل مسبقاً. سجّل الدخول بدلاً من ذلك.",
  weak_password: "كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل.",
  email_address_invalid: "هذا البريد غير مقبول. استخدم بريداً حقيقياً.",
  email_address_not_authorized: "تعذّر إرسال رسالة التأكيد لهذا البريد. تواصل معنا.",
  signup_disabled: "التسجيل متوقف حالياً.",
  over_email_send_rate_limit: "محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.",
  over_request_rate_limit: "محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.",
};

function authError(error: { code?: string; message: string }) {
  return AUTH_ERRORS[error.code ?? ""] ?? "تعذّر إتمام العملية. حاول مرة أخرى.";
}

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isLive()) return { error: "تسجيل الدخول يعمل بعد ربط قاعدة البيانات." };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "اكتب البريد وكلمة المرور." };
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: authError(error) };
  revalidatePath("/", "layout");
  redirect(safeNext(formData.get("next")));
}

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isLive()) return { error: "إنشاء الحساب يعمل بعد ربط قاعدة البيانات." };
  const fullName = String(formData.get("fullName") ?? "").trim().slice(0, 80);
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const role = formData.get("role") === "vendor" ? "vendor" : "customer";
  if (fullName.length < 2) return { error: "اكتب اسمك." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "اكتب بريداً إلكترونياً صحيحاً." };
  if (password.length < 8) return { error: "كلمة المرور 8 أحرف على الأقل." };
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName, role } } });
  if (error) return { error: authError(error) };
  if (!data.session) return { notice: "أرسلنا رابط التأكيد إلى بريدك. افتحه ثم سجّل الدخول." };
  revalidatePath("/", "layout");
  redirect(role === "vendor" ? "/onboarding" : safeNext(formData.get("next")));
}

export async function signOutAction() {
  if (isLive()) {
    const supabase = await createSessionClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/");
}

/* ---------- Vendor onboarding (live mode) ---------- */

export async function createProviderAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireUser("/onboarding");
  if (session.mode !== "live") redirect("/dashboard");
  if (session.role !== "vendor") return { error: "هذا الحساب مسجّل كعميل." };
  if (session.providerId) redirect("/dashboard");
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const tagline = String(formData.get("tagline") ?? "").trim().slice(0, 120);
  const about = String(formData.get("about") ?? "").trim().slice(0, 1000);
  const cityRaw = String(formData.get("city") ?? "");
  const city = (CITIES as readonly string[]).includes(cityRaw) ? cityRaw : "الدوحة";
  const categories = formData.getAll("categories").map(String).filter(isCategorySlug);
  const allowedSubs = new Set(categories.flatMap((c) => CATEGORY_MAP[c].subs));
  const subs = formData.getAll("subs").map(String).filter((s) => allowedSubs.has(s));
  const priceFrom = Math.round(Number(formData.get("priceFrom")));
  if (name.length < 2) return { error: "اكتب اسم الشركة أو الاستوديو." };
  if (!categories.length) return { error: "اختر قسماً واحداً على الأقل." };
  if (!Number.isFinite(priceFrom) || priceFrom <= 0) return { error: "اكتب السعر الذي تبدأ منه خدماتك." };
  try {
    await db.createProvider(session.customerId, { name, tagline, about, city, categories, subs, priceFrom });
  } catch {
    return { error: "تعذّر حفظ الملف. حاول مرة أخرى." };
  }
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

/* ---------- Customer ---------- */

export async function createRequestAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireUser("/request/new");
  const categories = formData.getAll("categories").map(String).filter(isCategorySlug);
  const title = String(formData.get("title") ?? "").trim().slice(0, 120);
  const description = String(formData.get("description") ?? "").trim().slice(0, 2000);
  const city = String(formData.get("city") ?? "").trim() || "الدوحة";
  const date = String(formData.get("date") ?? "");
  const budgetRaw = String(formData.get("budget") ?? "medium");
  const budget: Budget = BUDGETS.some((b) => b.value === budgetRaw) ? (budgetRaw as Budget) : "medium";

  if (!categories.length) return { error: "اختر خدمة واحدة على الأقل." };
  if (title.length < 4) return { error: "اكتب عنواناً قصيراً للمشروع." };
  if (description.length < 10) return { error: "صف مشروعك في سطر أو سطرين على الأقل." };

  let id: string;
  try {
    id = await db.createRequest(session, { title, description, categories, city, date, budget });
  } catch {
    return { error: "تعذّر إرسال الطلب. حاول مرة أخرى." };
  }
  revalidatePath("/requests");
  redirect(`/requests/${id}`);
}

export async function acceptOfferAction(formData: FormData) {
  const requestId = String(formData.get("requestId"));
  const session = await requireUser(`/requests/${requestId}`);
  await db.acceptOffer(session.customerId, String(formData.get("offerId")));
  revalidatePath(`/requests/${requestId}`);
}

export async function startChatAction(formData: FormData) {
  const providerId = String(formData.get("providerId"));
  const session = await requireUser(`/p/${providerId}`);
  const requestId = formData.get("requestId") ? String(formData.get("requestId")) : undefined;
  const provider = await db.getProvider(providerId);
  if (!provider) redirect("/");
  if (session.providerId === providerId) redirect("/messages");
  const id = await db.getOrCreateConversation(session.customerId, providerId, requestId);
  redirect(`/messages/${id}`);
}

export async function sendMessageAction(formData: FormData) {
  const conversationId = String(formData.get("conversationId"));
  const session = await requireUser(`/messages/${conversationId}`);
  const text = String(formData.get("text") ?? "").trim().slice(0, 2000);
  if (!text) return;
  await db.sendMessage(session, conversationId, text);
  revalidatePath(`/messages/${conversationId}`);
}

/* ---------- Vendor ---------- */

export async function sendOfferAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await getSession();
  if (session.role !== "vendor" || !session.providerId) return { error: "انتقل إلى حساب المزود أولاً." };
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
  const session = await requireVendor("/dashboard");
  await db.withdrawOffer(session.providerId, String(formData.get("offerId"))).catch(() => undefined);
  revalidatePath("/dashboard");
}

export async function startVendorChatAction(formData: FormData) {
  const session = await requireVendor("/dashboard");
  const request = await db.getRequest(String(formData.get("requestId")));
  if (!request) redirect("/dashboard");
  const id = await db.getOrCreateConversation(request.customerId, session.providerId, request.id);
  redirect(`/messages/${id}`);
}
