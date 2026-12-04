import "server-only";
import { isLive } from "../supabase/env";
import * as demo from "./demo";
import * as live from "./supabase";

export type { NewRequestInput } from "./demo";
export type { ProviderInput } from "./supabase";

/** Picks Supabase when it is configured, otherwise the in-memory demo store. Both expose the same functions. */
const impl = () => (isLive() ? live : demo);

export const listCategories = demo.listCategories;
export const listProviders: typeof demo.listProviders = (...a) => impl().listProviders(...a);
export const getProvider: typeof demo.getProvider = (...a) => impl().getProvider(...a);
export const createRequest: typeof demo.createRequest = (...a) => impl().createRequest(...a);
export const listCustomerRequests: typeof demo.listCustomerRequests = (...a) => impl().listCustomerRequests(...a);
export const getRequest: typeof demo.getRequest = (...a) => impl().getRequest(...a);
export const listOffersForRequest: typeof demo.listOffersForRequest = (...a) => impl().listOffersForRequest(...a);
export const acceptOffer: typeof demo.acceptOffer = (...a) => impl().acceptOffer(...a);
export const listOpenRequestsForProvider: typeof demo.listOpenRequestsForProvider = (...a) => impl().listOpenRequestsForProvider(...a);
export const listProviderOffers: typeof demo.listProviderOffers = (...a) => impl().listProviderOffers(...a);
export const sendOffer: typeof demo.sendOffer = (...a) => impl().sendOffer(...a);
export const withdrawOffer: typeof demo.withdrawOffer = (...a) => impl().withdrawOffer(...a);
export const getOrCreateConversation: typeof demo.getOrCreateConversation = (...a) => impl().getOrCreateConversation(...a);
export const listConversations: typeof demo.listConversations = (...a) => impl().listConversations(...a);
export const getConversation: typeof demo.getConversation = (...a) => impl().getConversation(...a);
export const sendMessage: typeof demo.sendMessage = (...a) => impl().sendMessage(...a);
export const createProvider = live.createProvider;
