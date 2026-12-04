export type CategorySlug = "photo" | "video" | "design" | "casting" | "voice" | "gear";

export type Category = {
  slug: CategorySlug;
  name: string;
  description: string;
  subs: string[];
};

export type Service = { name: string; description: string; price: number };
export type Review = { author: string; rating: number; text: string; service: string };

export type Provider = {
  id: string;
  name: string;
  tagline: string;
  about: string;
  city: string;
  categories: CategorySlug[];
  subs: string[];
  rating: number;
  reviewsCount: number;
  completed: number;
  responseHours: number;
  verified: boolean;
  priceFrom: number;
  tone: string;
  services: Service[];
  portfolio: string[];
  reviews: Review[];
};

export type Budget = "economy" | "medium" | "high" | "flexible";

export type ProjectRequest = {
  id: string;
  customerId: string;
  title: string;
  description: string;
  categories: CategorySlug[];
  city: string;
  date: string;
  budget: Budget;
  status: "open" | "accepted";
  acceptedOfferId?: string;
  createdAt: number;
};

export type Offer = {
  id: string;
  requestId: string;
  providerId: string;
  price: number;
  days: number;
  note: string;
  createdAt: number;
};

export type Conversation = {
  id: string;
  customerId: string;
  providerId: string;
  requestId?: string;
};

export type Message = {
  id: string;
  conversationId: string;
  sender: "customer" | "provider";
  text: string;
  createdAt: number;
};

export type Role = "customer" | "vendor";

export type Session = {
  /** "demo": in-memory sample data. "live": Supabase. */
  mode: "demo" | "live";
  role: Role | "guest";
  /** The signed-in user's id ("" for guests). Used as the customer id on requests. */
  customerId: string;
  /** The vendor's provider id, or null if the user has no provider profile. */
  providerId: string | null;
  email: string | null;
  fullName: string;
};
