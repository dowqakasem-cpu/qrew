import "server-only";
import { CATEGORIES } from "../catalog";
import { getSupabaseContext } from "../supabase/context";
import type {
  Budget, CategorySlug, Conversation, Message, Offer, ProjectRequest, Provider, Session,
} from "../types";
import type { NewRequestInput } from "./demo";

/* eslint-disable @typescript-eslint/no-explicit-any */

const PROVIDER_SELECT = "*, services(*), portfolio_items(*), reviews(*)";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function db() {
  return (await getSupabaseContext()).supabase;
}

function fail(error: { message: string } | null): asserts error is null {
  if (error) throw new Error(error.message);
}

const byPos = (a: any, b: any) => (a.position ?? 0) - (b.position ?? 0);

function toProvider(r: any): Provider {
  return {
    id: r.id,
    name: r.name,
    tagline: r.tagline,
    about: r.about,
    city: r.city,
    categories: r.categories,
    subs: r.subs,
    rating: Number(r.rating),
    reviewsCount: r.reviews_count,
    completed: r.completed,
    responseHours: r.response_hours,
    verified: r.verified,
    priceFrom: r.price_from,
    tone: r.tone,
    services: [...(r.services ?? [])].sort(byPos).map((s: any) => ({ name: s.name, description: s.description, price: s.price })),
    portfolio: [...(r.portfolio_items ?? [])].sort(byPos).map((p: any) => p.tone),
    reviews: [...(r.reviews ?? [])]
      .sort((a: any, b: any) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .map((v: any) => ({ author: v.author_name, rating: v.rating, text: v.text, service: v.service })),
  };
}

function toRequest(r: any): ProjectRequest {
  return {
    id: r.id,
    customerId: r.customer_id,
    title: r.title,
    description: r.description,
    categories: r.categories,
    city: r.city,
    date: r.date ?? "",
    budget: r.budget as Budget,
    status: r.status,
    acceptedOfferId: r.accepted_offer_id ?? undefined,
    createdAt: Date.parse(r.created_at),
  };
}

function toOffer(r: any): Offer {
  return { id: r.id, requestId: r.request_id, providerId: r.provider_id, price: r.price, days: r.days, note: r.note, createdAt: Date.parse(r.created_at) };
}

function toMessage(r: any): Message {
  return { id: r.id, conversationId: r.conversation_id, sender: r.sender, text: r.text, createdAt: Date.parse(r.created_at) };
}

/* ---------- Catalog ---------- */

export async function listProviders(filter: { category?: CategorySlug; sub?: string; q?: string } = {}) {
  const supabase = await db();
  let query = supabase.from("providers").select(PROVIDER_SELECT);
  if (filter.category) query = query.contains("categories", [filter.category]);
  if (filter.sub) query = query.contains("subs", [filter.sub]);
  const q = filter.q?.replace(/[%_,().*"\\]/g, " ").trim();
  if (q) {
    const cats = CATEGORIES.filter((c) => c.name.includes(q)).map((c) => c.slug);
    const ors = ["name", "tagline", "about", "city"].map((f) => `${f}.ilike.%${q}%`);
    ors.push(`subs.cs.{"${q}"}`);
    if (cats.length) ors.push(`categories.ov.{${cats.join(",")}}`);
    query = query.or(ors.join(","));
  }
  const { data, error } = await query.order("rating", { ascending: false }).order("reviews_count", { ascending: false }).limit(50);
  fail(error);
  return (data ?? []).map(toProvider);
}

export async function getProvider(id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await db();
  const { data, error } = await supabase.from("providers").select(PROVIDER_SELECT).eq("id", id).maybeSingle();
  fail(error);
  return data ? toProvider(data) : null;
}

/* ---------- Requests & offers (customer) ---------- */

export async function createRequest(session: Session, input: NewRequestInput) {
  const supabase = await db();
  const { data, error } = await supabase
    .from("requests")
    .insert({
      customer_id: session.customerId,
      title: input.title,
      description: input.description,
      categories: input.categories,
      city: input.city,
      date: input.date || null,
      budget: input.budget,
    })
    .select("id")
    .single();
  fail(error);
  return data!.id as string;
}

export async function listCustomerRequests(customerId: string) {
  const supabase = await db();
  const { data, error } = await supabase
    .from("requests")
    .select("*, offers!offers_request_id_fkey(count)")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });
  fail(error);
  return (data ?? []).map((r: any) => ({ ...toRequest(r), offersCount: r.offers?.[0]?.count ?? 0 }));
}

export async function getRequest(id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await db();
  const { data, error } = await supabase.from("requests").select("*").eq("id", id).maybeSingle();
  fail(error);
  return data ? toRequest(data) : null;
}

export async function listOffersForRequest(requestId: string) {
  const supabase = await db();
  const { data, error } = await supabase
    .from("offers")
    .select(`*, provider:providers(${PROVIDER_SELECT})`)
    .eq("request_id", requestId);
  fail(error);
  return (data ?? []).filter((o: any) => o.provider).map((o: any) => ({ ...toOffer(o), provider: toProvider(o.provider) }));
}

export async function acceptOffer(_customerId: string, offerId: string) {
  const supabase = await db();
  const { error } = await supabase.rpc("accept_offer", { p_offer_id: offerId });
  fail(error);
}

/* ---------- Vendor ---------- */

export async function listOpenRequestsForProvider(providerId: string) {
  const supabase = await db();
  const [{ data: reqs, error: e1 }, { data: mine, error: e2 }, { data: me }] = await Promise.all([
    supabase.from("requests").select("*").eq("status", "open").order("created_at", { ascending: false }).limit(100),
    supabase.from("offers").select("request_id").eq("provider_id", providerId),
    supabase.from("providers").select("owner_id").eq("id", providerId).maybeSingle(),
  ]);
  fail(e1);
  fail(e2);
  const offered = new Set((mine ?? []).map((o: any) => o.request_id));
  // RLS already limits this to open requests in the vendor's categories (plus the vendor's own requests as a customer).
  return (reqs ?? []).filter((r: any) => !offered.has(r.id) && r.customer_id !== me?.owner_id).map(toRequest);
}

export async function listProviderOffers(providerId: string) {
  const supabase = await db();
  const { data, error } = await supabase
    .from("offers")
    .select("*, request:requests!offers_request_id_fkey(*)")
    .eq("provider_id", providerId)
    .order("created_at", { ascending: false });
  fail(error);
  return (data ?? []).filter((o: any) => o.request).map((o: any) => ({ ...toOffer(o), request: toRequest(o.request) }));
}

export async function sendOffer(providerId: string, input: { requestId: string; price: number; days: number; note: string }) {
  const supabase = await db();
  const { error } = await supabase.from("offers").insert({
    request_id: input.requestId,
    provider_id: providerId,
    price: Math.round(input.price),
    days: input.days,
    note: input.note,
  });
  if (error?.code === "23505") return; // already sent
  fail(error);
}

export async function withdrawOffer(providerId: string, offerId: string) {
  const supabase = await db();
  const { error } = await supabase.from("offers").delete().eq("id", offerId).eq("provider_id", providerId);
  fail(error);
}

/* ---------- Messages ---------- */

export async function getOrCreateConversation(customerId: string, providerId: string, requestId?: string) {
  const supabase = await db();
  const { data: found, error } = await supabase
    .from("conversations")
    .select("id")
    .eq("customer_id", customerId)
    .eq("provider_id", providerId)
    .maybeSingle();
  fail(error);
  if (found) return found.id as string;
  const { data, error: e2 } = await supabase
    .from("conversations")
    .insert({ customer_id: customerId, provider_id: providerId, request_id: requestId ?? null })
    .select("id")
    .single();
  fail(e2);
  return data!.id as string;
}

export async function listConversations(session: Session) {
  const supabase = await db();
  let query = supabase.from("conversations").select(`*, provider:providers(${PROVIDER_SELECT}), messages(id, conversation_id, sender, text, created_at)`);
  query = session.role === "vendor" && session.providerId
    ? query.eq("provider_id", session.providerId)
    : query.eq("customer_id", session.customerId);
  const { data, error } = await query;
  fail(error);
  return (data ?? [])
    .map((c: any) => {
      const msgs = (c.messages ?? []).map(toMessage).sort((a: Message, b: Message) => a.createdAt - b.createdAt);
      const last = msgs.at(-1) as Message | undefined;
      const conv: Conversation = { id: c.id, customerId: c.customer_id, providerId: c.provider_id, requestId: c.request_id ?? undefined };
      return { ...conv, provider: toProvider(c.provider), last, updatedAt: last?.createdAt ?? Date.parse(c.created_at) };
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getConversation(session: Session, id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await db();
  const { data: c, error } = await supabase
    .from("conversations")
    .select(`*, provider:providers(${PROVIDER_SELECT}), request:requests(*), messages(*)`)
    .eq("id", id)
    .maybeSingle();
  fail(error);
  if (!c) return null;
  const isCustomer = c.customer_id === session.customerId;
  const isVendor = session.providerId != null && c.provider_id === session.providerId;
  if (!(session.role === "vendor" ? isVendor : isCustomer)) return null;
  return {
    id: c.id as string,
    customerId: c.customer_id as string,
    providerId: c.provider_id as string,
    requestId: (c.request_id ?? undefined) as string | undefined,
    provider: toProvider(c.provider),
    request: c.request ? toRequest(c.request) : null,
    messages: (c.messages ?? []).map(toMessage).sort((a: Message, b: Message) => a.createdAt - b.createdAt),
  };
}

export async function sendMessage(session: Session, conversationId: string, text: string) {
  const supabase = await db();
  const { error } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender: session.role === "vendor" ? "provider" : "customer",
    text,
  });
  fail(error);
}

/* ---------- Vendor profile ---------- */

export type ProviderInput = {
  name: string;
  tagline: string;
  about: string;
  city: string;
  categories: CategorySlug[];
  subs: string[];
  priceFrom: number;
};

export async function createProvider(ownerId: string, input: ProviderInput) {
  const supabase = await db();
  const { data, error } = await supabase
    .from("providers")
    .insert({
      owner_id: ownerId,
      name: input.name,
      tagline: input.tagline,
      about: input.about,
      city: input.city,
      categories: input.categories,
      subs: input.subs,
      price_from: input.priceFrom,
    })
    .select("id")
    .single();
  fail(error);
  return data!.id as string;
}
