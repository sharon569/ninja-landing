-- Leads from the public contact form (/api/lead).
-- NOT APPLIED. Review, then run once in the Supabase SQL editor (or `supabase db push`).
-- Writes happen only through the server with the service-role key (bypasses RLS),
-- so RLS is enabled with NO policies: anon/authenticated clients can neither read nor write.

create table if not exists public.leads (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  name          text not null check (char_length(name) between 2 and 80),
  phone         text not null check (char_length(phone) <= 20),
  email         text check (email is null or char_length(email) <= 254),
  topic         text check (topic is null or char_length(topic) <= 80),
  message       text check (message is null or char_length(message) <= 2000),
  source_page   text check (source_page is null or char_length(source_page) <= 200),
  -- { first: {utm_*, gclid, gbraid, wbraid, fbclid, landing_page, referrer, ts}, last: {...} }
  attribution   jsonb not null default '{}'::jsonb,
  user_agent    text,
  notified      boolean not null default false,  -- admin email sent
  status        text not null default 'new'      -- new | contacted | qualified | won | lost | spam
);

create index if not exists leads_created_idx on public.leads (created_at desc);
create index if not exists leads_gclid_idx on public.leads ((attribution #>> '{last,gclid}'))
  where attribution #>> '{last,gclid}' is not null;

alter table public.leads enable row level security;

-- Intentionally no policies. If the portal admin should read leads later, add e.g.:
-- create policy leads_admin_select on public.leads for select using (public.is_admin());
