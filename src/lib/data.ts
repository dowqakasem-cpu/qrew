import "server-only";
import { CATEGORIES, CATEGORY_MAP } from "./catalog";
import { SEED_CONVERSATIONS, SEED_MESSAGES, SEED_OFFERS, SEED_PROVIDERS, SEED_REQUESTS } from "./demo-seed";
import type {
  Budget, CategorySlug, Conversation, Message, Offer, ProjectRequest, Provider, Session,
} from "./types";

/**
 * Data access for Qrew.
 * This first version keeps data in server memory (demo mode), seeded with sample data.
 * Every function is async so it can be swapped for Supabase queries without touching the pages.
 */

type Store = {
  providers: Provider[];
  requests: ProjectRequest[];
  offers: Offer[];
  conversations: Conversation[];
  messages: Message[];
  seq: number;
};

const g = globalThis as unknown as { __qrewStore?: Store };

function store(): Store {
  if (!g.__qrewStore) {
    g.__qrewStore = {
      providers: structuredClone(SEED_PROVIDERS),
      requests: structuredClone(SEED_REQUESTS),
      offers: structuredClone(SEED_OFFERS),
      conversations: structuredClone(SEED_CONVERSATIONS),
      messages: structuredClone(SEED_MESSAGES),
      seq: 100,
    };
  }
  return g.__qrewStore;
}

function nextId(prefix: string) {
  const s = store();
  s.seq += 1;
  return `${prefix}${s.seq}`;
}

/* ---------- Catalog ---------- */

export async function listCategories() {
  return CATEGORIES;
}

export async function listProviders(filter: { category?: CategorySlug; sub?: string; q?: string } = {}) {
  const q = filter.q?.trim().toLowerCase();
  return store()
    .providers.filter((p) => !filter.category || p.categories.includes(filter.category))
    .filter((p) => !filter.sub || p.subs.includes(filter.sub))
    .filter((p) => {
      if (!q) return true;
      const hay = [p.name, p.tagline, p.about, p.city, ...p.subs, ...p.categories.map((c) => CATEGORY_MAP[c].name), ...p.services.map((s) => s.name)]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    })
    .sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
}

export async function getProvider(id: string) {
  return store().providers.find((p) => p.id === id) ?? null;
}

/* ---------- Requests & offers (customer) ---------- */

export type NewRequestInput = {
  title: string;
  description: string;
  categories: CategorySlug[];
  city: string;
  date: string;
  budget: Budget;
};

export async function createRequest(session: Session, input: NewRequestInput) {
  const s = store();
  const req: ProjectRequest = {
    id: nextId("r"),
    customerId: session.customerId,
    ...input,
    status: "open",
    createdAt: Date.now(),
  };
  s.requests.unshift(req);

  // Demo only: simulate two matching providers answering right away,
  // so the offers screen has something to compare. The demo vendor account (p1) answers manually.
  const matching = s.providers.filter((p) => p.id !== session.providerId && p.categories.some((c) => input.categories.includes(c))).slice(0, 2);
  for (const p of matching) {
    s.offers.push({
      id: nextId("o"),
      requestId: req.id,
      providerId: p.id,
      price: Math.round((p.priceFrom * (1.2 + Math.random())) / 50) * 50,
      days: 2 + Math.floor(Math.random() * 6),
      note: "عرض تلقائي في النسخة التجريبية",
      createdAt: Date.now(),
    });
  }
  return req.id;
}

export async function listCustomerRequests(customerId: string) {
  const s = store();
  return s.requests
    .filter((r) => r.customerId === customerId)
    .map((r) => ({ ...r, offersCount: s.offers.filter((o) => o.requestId === r.id).length }));
}

export async function getRequest(id: string) {
  return store().requests.find((r) => r.id === id) ?? null;
}

export async function listOffersForRequest(requestId: string) {
  const s = store();
  return s.offers
    .filter((o) => o.requestId === requestId)
    .map((o) => ({ ...o, provider: s.providers.find((p) => p.id === o.providerId)! }))
    .filter((o) => o.provider);
}

export async function acceptOffer(customerId: string, offerId: string) {
  const s = store();
  const offer = s.offers.find((o) => o.id === offerId);
  const req = offer && s.requests.find((r) => r.id === offer.requestId);
  if (!offer || !req || req.customerId !== customerId) throw new Error("not allowed");
  if (req.acceptedOfferId === offerId) {
    req.acceptedOfferId = undefined;
    req.status = "open";
  } else {
    req.acceptedOfferId = offerId;
    req.status = "accepted";
  }
}

/* ---------- Vendor ---------- */

export async function listOpenRequestsForProvider(providerId: string) {
  const s = store();
  const p = s.providers.find((x) => x.id === providerId);
  if (!p) return [];
  return s.requests.filter(
    (r) =>
      r.status === "open" &&
      r.categories.some((c) => p.categories.includes(c)) &&
      !s.offers.some((o) => o.requestId === r.id && o.providerId === providerId),
  );
}

export async function listProviderOffers(providerId: string) {
  const s = store();
  return s.offers
    .filter((o) => o.providerId === providerId)
    .map((o) => ({ ...o, request: s.requests.find((r) => r.id === o.requestId)! }))
    .filter((o) => o.request)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function sendOffer(providerId: string, input: { requestId: string; price: number; days: number; note: string }) {
  const s = store();
  const req = s.requests.find((r) => r.id === input.requestId);
  if (!req || req.status !== "open") throw new Error("request not open");
  if (s.offers.some((o) => o.requestId === req.id && o.providerId === providerId)) return;
  s.offers.push({ id: nextId("o"), providerId, createdAt: Date.now(), ...input });
}

export async function withdrawOffer(providerId: string, offerId: string) {
  const s = store();
  const offer = s.offers.find((o) => o.id === offerId && o.providerId === providerId);
  if (!offer) return;
  const req = s.requests.find((r) => r.id === offer.requestId);
  if (req?.acceptedOfferId === offerId) throw new Error("offer already accepted");
  s.offers = s.offers.filter((o) => o.id !== offerId);
}

/* ---------- Messages ---------- */

export async function getOrCreateConversation(customerId: string, providerId: string, requestId?: string) {
  const s = store();
  const found = s.conversations.find((c) => c.customerId === customerId && c.providerId === providerId);
  if (found) return found.id;
  const c: Conversation = { id: nextId("c"), customerId, providerId, requestId };
  s.conversations.push(c);
  return c.id;
}

export async function listConversations(session: Session) {
  const s = store();
  const mine = s.conversations.filter((c) =>
    session.role === "customer" ? c.customerId === session.customerId : c.providerId === session.providerId,
  );
  return mine
    .map((c) => {
      const msgs = s.messages.filter((m) => m.conversationId === c.id);
      const last = msgs[msgs.length - 1];
      const provider = s.providers.find((p) => p.id === c.providerId)!;
      return { ...c, provider, last, updatedAt: last?.createdAt ?? 0 };
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getConversation(session: Session, id: string) {
  const s = store();
  const c = s.conversations.find((x) => x.id === id);
  if (!c) return null;
  const allowed = session.role === "customer" ? c.customerId === session.customerId : c.providerId === session.providerId;
  if (!allowed) return null;
  return {
    ...c,
    provider: s.providers.find((p) => p.id === c.providerId)!,
    request: c.requestId ? s.requests.find((r) => r.id === c.requestId) ?? null : null,
    messages: s.messages.filter((m) => m.conversationId === id).sort((a, b) => a.createdAt - b.createdAt),
  };
}

export async function sendMessage(session: Session, conversationId: string, text: string) {
  const conv = await getConversation(session, conversationId);
  if (!conv) throw new Error("not allowed");
  store().messages.push({
    id: nextId("m"),
    conversationId,
    sender: session.role === "customer" ? "customer" : "provider",
    text,
    createdAt: Date.now(),
  });
}
