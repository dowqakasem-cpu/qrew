-- Qrew: initial schema
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

------------------------------------------------------------------
-- Tables
------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'vendor')),
  created_at timestamptz not null default now()
);

create table public.providers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid unique references auth.users on delete cascade, -- null for sample providers
  name text not null check (char_length(name) between 2 and 80),
  tagline text not null default '' check (char_length(tagline) <= 120),
  about text not null default '' check (char_length(about) <= 1000),
  city text not null default 'الدوحة',
  categories text[] not null default '{}'
    check (categories <@ array['photo', 'video', 'design', 'casting', 'voice', 'gear']::text[]),
  subs text[] not null default '{}',
  rating numeric(2, 1) not null default 0,
  reviews_count int not null default 0,
  completed int not null default 0,
  response_hours int not null default 24 check (response_hours between 1 and 168),
  verified boolean not null default false,
  price_from int not null default 0 check (price_from >= 0),
  tone text not null default '#8A1538' check (tone ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  description text not null default '',
  price int not null check (price >= 0),
  position int not null default 0
);

create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers on delete cascade,
  tone text not null default '#14110F' check (tone ~ '^#[0-9A-Fa-f]{6}$'),
  image_url text,
  position int not null default 0
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers on delete cascade,
  customer_id uuid references auth.users on delete set null,
  author_name text not null default 'عميل',
  rating int not null check (rating between 1 and 5),
  text text not null default '',
  service text not null default '',
  created_at timestamptz not null default now()
);

create table public.requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 4 and 80),
  description text not null check (char_length(description) between 10 and 1000),
  categories text[] not null
    check (cardinality(categories) > 0 and categories <@ array['photo', 'video', 'design', 'casting', 'voice', 'gear']::text[]),
  city text not null default 'الدوحة',
  date date,
  budget text not null default 'medium' check (budget in ('economy', 'medium', 'high', 'flexible')),
  status text not null default 'open' check (status in ('open', 'accepted')),
  accepted_offer_id uuid,
  created_at timestamptz not null default now()
);

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests on delete cascade,
  provider_id uuid not null references public.providers on delete cascade,
  price int not null check (price > 0),
  days int not null check (days between 1 and 365),
  note text not null default '' check (char_length(note) <= 300),
  created_at timestamptz not null default now(),
  unique (request_id, provider_id)
);

alter table public.requests
  add constraint requests_accepted_offer_fk foreign key (accepted_offer_id) references public.offers on delete set null;

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users on delete cascade,
  provider_id uuid not null references public.providers on delete cascade,
  request_id uuid references public.requests on delete set null,
  created_at timestamptz not null default now(),
  unique (customer_id, provider_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations on delete cascade,
  sender text not null check (sender in ('customer', 'provider')),
  sender_id uuid not null default auth.uid() references auth.users on delete cascade,
  text text not null check (char_length(text) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index on public.providers using gin (categories);
create index on public.requests using gin (categories);
create index on public.requests (customer_id);
create index on public.offers (provider_id);
create index on public.messages (conversation_id, created_at);
create index on public.services (provider_id);
create index on public.portfolio_items (provider_id);
create index on public.reviews (provider_id);

------------------------------------------------------------------
-- New users get a profile (role comes from the sign-up form)
------------------------------------------------------------------

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when new.raw_user_meta_data ->> 'role' = 'vendor' then 'vendor' else 'customer' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

------------------------------------------------------------------
-- Helpers used by the security policies (security definer avoids policy recursion)
------------------------------------------------------------------

create function public.my_provider_id()
returns uuid language sql stable security definer set search_path = ''
as $$ select id from public.providers where owner_id = (select auth.uid()) $$;

create function public.is_request_owner(rid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.requests where id = rid and customer_id = (select auth.uid())) $$;

-- An open request in one of my categories, or one I already sent an offer on.
create function public.request_visible_to_me(rid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.requests r
    join public.providers p on p.owner_id = (select auth.uid())
    where r.id = rid
      and (
        (r.status = 'open' and r.categories && p.categories)
        or exists (select 1 from public.offers o where o.request_id = r.id and o.provider_id = p.id)
      )
  )
$$;

create function public.can_offer(rid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.requests r
    join public.providers p on p.owner_id = (select auth.uid())
    where r.id = rid and r.status = 'open' and r.categories && p.categories and r.customer_id <> p.owner_id
  )
$$;

create function public.conversation_side(cid uuid)
returns text language sql stable security definer set search_path = ''
as $$
  select case
    when c.customer_id = (select auth.uid()) then 'customer'
    when c.provider_id = public.my_provider_id() then 'provider'
  end
  from public.conversations c
  where c.id = cid
$$;

------------------------------------------------------------------
-- Row level security
------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.providers enable row level security;
alter table public.services enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.reviews enable row level security;
alter table public.requests enable row level security;
alter table public.offers enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- profiles: each user sees and edits only their own
create policy "own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "edit own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke update on public.profiles from authenticated, anon;
grant update (full_name) on public.profiles to authenticated;

-- providers and their public content: anyone can browse; owners edit their own
create policy "browse providers" on public.providers for select to anon, authenticated using (true);
create policy "create my provider" on public.providers for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "edit my provider" on public.providers for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
revoke insert, update on public.providers from authenticated, anon;
grant insert (owner_id, name, tagline, about, city, categories, subs, price_from, response_hours, tone) on public.providers to authenticated;
grant update (name, tagline, about, city, categories, subs, price_from, response_hours, tone) on public.providers to authenticated;

create policy "browse services" on public.services for select to anon, authenticated using (true);
create policy "manage my services" on public.services for all to authenticated
  using (provider_id = public.my_provider_id()) with check (provider_id = public.my_provider_id());

create policy "browse portfolio" on public.portfolio_items for select to anon, authenticated using (true);
create policy "manage my portfolio" on public.portfolio_items for all to authenticated
  using (provider_id = public.my_provider_id()) with check (provider_id = public.my_provider_id());

create policy "browse reviews" on public.reviews for select to anon, authenticated using (true);

-- requests: the customer sees theirs; matching vendors see open ones
create policy "see requests" on public.requests for select to authenticated
  using (customer_id = (select auth.uid()) or public.request_visible_to_me(id));
create policy "create my request" on public.requests for insert to authenticated with check (customer_id = (select auth.uid()));
revoke update on public.requests from authenticated, anon; -- accepting goes through accept_offer()

-- offers: the request owner and the offering vendor
create policy "see offers" on public.offers for select to authenticated
  using (provider_id = public.my_provider_id() or public.is_request_owner(request_id));
create policy "send offer" on public.offers for insert to authenticated
  with check (provider_id = public.my_provider_id() and public.can_offer(request_id));
create policy "withdraw offer" on public.offers for delete to authenticated
  using (
    provider_id = public.my_provider_id()
    and not exists (select 1 from public.requests r where r.id = request_id and r.accepted_offer_id = offers.id)
  );
revoke update on public.offers from authenticated, anon;

-- conversations and messages: only the two participants
create policy "see my conversations" on public.conversations for select to authenticated
  using (customer_id = (select auth.uid()) or provider_id = public.my_provider_id());
create policy "start conversation" on public.conversations for insert to authenticated
  with check (
    customer_id = (select auth.uid())
    or (
      provider_id = public.my_provider_id()
      and request_id is not null
      and public.request_visible_to_me(request_id)
      and customer_id = (select r.customer_id from public.requests r where r.id = request_id)
    )
  );
revoke update on public.conversations from authenticated, anon;

create policy "read messages" on public.messages for select to authenticated
  using (public.conversation_side(conversation_id) is not null);
create policy "send message" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and sender = public.conversation_side(conversation_id));
revoke update on public.messages from authenticated, anon;

------------------------------------------------------------------
-- Accept (or un-accept) an offer: only the request owner, only offers on that request
------------------------------------------------------------------

create function public.accept_offer(p_offer_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request_id uuid;
  v_current uuid;
begin
  select o.request_id into v_request_id
  from public.offers o
  join public.requests r on r.id = o.request_id
  where o.id = p_offer_id and r.customer_id = (select auth.uid());

  if v_request_id is null then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  select accepted_offer_id into v_current from public.requests where id = v_request_id for update;

  if v_current = p_offer_id then
    update public.requests set accepted_offer_id = null, status = 'open' where id = v_request_id;
  else
    update public.requests set accepted_offer_id = p_offer_id, status = 'accepted' where id = v_request_id;
  end if;
end;
$$;

revoke execute on function public.accept_offer(uuid) from public, anon;
grant execute on function public.accept_offer(uuid) to authenticated;

------------------------------------------------------------------
-- Keep provider ratings in sync with reviews
------------------------------------------------------------------

create function public.refresh_provider_rating()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  pid uuid := coalesce(new.provider_id, old.provider_id);
begin
  update public.providers p
  set rating = coalesce((select round(avg(rating)::numeric, 1) from public.reviews where provider_id = pid), 0),
      reviews_count = (select count(*) from public.reviews where provider_id = pid)
  where p.id = pid;
  return null;
end;
$$;

create trigger reviews_refresh_rating
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_provider_rating();
