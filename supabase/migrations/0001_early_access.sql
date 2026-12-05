-- THUNAI early access registrations
create table if not exists public.early_access (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  full_name          text not null check (char_length(full_name) between 2 and 100),
  mobile             text not null check (mobile ~ '^\+?[0-9]{8,15}$'),
  parent_city        text not null check (char_length(parent_city) between 2 and 80),
  email              text,
  preferred_language text check (preferred_language in ('ta','ml','en','te','hi','kn')),
  features           text[] not null default '{}',
  monthly_budget     text check (monthly_budget in ('under-500','500-1000','1000-2000','2000-plus','not-sure')),
  consent            boolean not null check (consent),
  source             text not null default 'website'
);

-- The website may only INSERT. No one can read rows with the anon/publishable key.
alter table public.early_access enable row level security;

drop policy if exists "website can register early access" on public.early_access;
create policy "website can register early access"
  on public.early_access for insert
  to anon
  with check (consent);
