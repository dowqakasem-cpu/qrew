-- Qrew: explicit table privileges.
-- Newer Supabase projects no longer grant anon/authenticated access to new tables automatically.
-- RLS policies (0001) decide which rows each user sees; these grants decide which operations are possible at all.
-- Safe to run more than once.

revoke all on public.profiles, public.providers, public.services, public.portfolio_items, public.reviews,
  public.requests, public.offers, public.conversations, public.messages from anon, authenticated;

-- Visitors: the public catalog only
grant select on public.providers, public.services, public.portfolio_items, public.reviews to anon;

-- Signed-in users
grant select on public.profiles, public.providers, public.services, public.portfolio_items, public.reviews,
  public.requests, public.offers, public.conversations, public.messages to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant insert (owner_id, name, tagline, about, city, categories, subs, price_from, response_hours, tone) on public.providers to authenticated;
grant update (name, tagline, about, city, categories, subs, price_from, response_hours, tone) on public.providers to authenticated;
grant insert, update, delete on public.services, public.portfolio_items to authenticated;
grant insert on public.requests, public.conversations, public.messages to authenticated;
grant insert, delete on public.offers to authenticated;

-- Server-side admin key (bypasses RLS; never used in the browser)
grant all on public.profiles, public.providers, public.services, public.portfolio_items, public.reviews,
  public.requests, public.offers, public.conversations, public.messages to service_role;

-- Helper functions used inside the policies
grant execute on function public.my_provider_id(), public.is_request_owner(uuid), public.request_visible_to_me(uuid),
  public.can_offer(uuid), public.conversation_side(uuid) to authenticated;
grant execute on function public.accept_offer(uuid) to authenticated;
