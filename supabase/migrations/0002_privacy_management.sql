-- THUNAI 0002 — privacy management
-- Separate, versioned consents; parent consent; data requests; anonymous cookie
-- choice log; append-only audit log. The website's public (anon) key may only
-- INSERT, and only records that carry the required consents. Reads, updates and
-- deletes happen solely through the server's service key (admin API).

-- ── early_access: three separate consents + versioning; allow later withdrawal ──
alter table public.early_access drop constraint if exists early_access_consent_check;
alter table public.early_access
  add column if not exists privacy_ack       boolean,
  add column if not exists contact_consent   boolean,
  add column if not exists marketing_consent boolean not null default false,
  add column if not exists consent_version   text,
  add column if not exists consent_hashes    jsonb not null default '{}'::jsonb,
  add column if not exists consented_at      timestamptz,
  add column if not exists withdrawn_at      timestamptz;

drop policy if exists "website can register early access" on public.early_access;
create policy "website can register early access" on public.early_access
  for insert to anon
  with check (consent and contact_consent and privacy_ack and consent_version is not null and withdrawn_at is null);

-- ── parent consents: given by the parent (or with help), pending phone verification ──
create table if not exists public.parent_consents (
  id                      uuid primary key default gen_random_uuid(),
  reference               text not null unique,
  created_at              timestamptz not null default now(),
  filled_by               text not null check (filled_by in ('self','assisted')),
  helper_name             text check (helper_name is null or char_length(helper_name) between 2 and 100),
  parent_name             text not null check (char_length(parent_name) between 1 and 80),
  mobile                  text not null check (mobile ~ '^\+?[0-9]{8,15}$'),
  language                text not null check (language in ('ta','ml','en','te','hi','kn')),
  frequency               text not null check (frequency in ('daily','twice-daily','alternate-days','weekly')),
  time_windows            text[] not null check (cardinality(time_windows) >= 1 and time_windows <@ array['morning','afternoon','evening']),
  family_contact_name     text check (family_contact_name is null or char_length(family_contact_name) between 2 and 100),
  family_contact_relation text check (family_contact_relation is null or char_length(family_contact_relation) <= 40),
  update_types            text[] not null default '{}' check (update_types <@ array['wellbeing','medicine-status','meals','requests']),
  automated_calls         boolean not null,
  voice_processing        boolean not null,
  medicine_reminders      boolean not null default false,
  family_updates          boolean not null default false,
  consent_version         text not null,
  consent_hashes          jsonb not null default '{}'::jsonb,
  source                  text not null default 'web_form',
  status                  text not null default 'pending_verification' check (status in ('pending_verification','verified','withdrawn')),
  verified_at             timestamptz,
  withdrawn_at            timestamptz,
  constraint assisted_needs_helper        check (filled_by <> 'assisted' or helper_name is not null),
  constraint medicine_status_needs_consent check (medicine_reminders or not ('medicine-status' = any(update_types))),
  constraint updates_need_consent         check (family_updates or cardinality(update_types) = 0),
  constraint updates_need_recipient       check (not family_updates or family_contact_name is not null)
);
alter table public.parent_consents enable row level security;
drop policy if exists "website can record parent consent" on public.parent_consents;
create policy "website can record parent consent" on public.parent_consents
  for insert to anon
  with check (automated_calls and voice_processing and status = 'pending_verification' and verified_at is null and withdrawn_at is null);

-- ── data requests: deletion, withdrawal, access, correction, nomination, grievance ──
create table if not exists public.data_requests (
  id              uuid primary key default gen_random_uuid(),
  reference       text not null unique,
  created_at      timestamptz not null default now(),
  type            text not null check (type in ('delete','withdraw','access','correct','nominate','grievance')),
  role            text not null check (role in ('family','parent','guardian','other')),
  full_name       text not null check (char_length(full_name) between 2 and 100),
  mobile          text check (mobile is null or mobile ~ '^\+?[0-9]{8,15}$'),
  email           text check (email is null or char_length(email) <= 254),
  given_reference text check (given_reference is null or char_length(given_reference) <= 40),
  details         text check (details is null or char_length(details) <= 1000),
  status          text not null default 'received' check (status in ('received','verified','completed','rejected')),
  verified_at     timestamptz,
  completed_at    timestamptz,
  constraint contact_required check (mobile is not null or email is not null)
);
alter table public.data_requests enable row level security;
drop policy if exists "website can submit data requests" on public.data_requests;
create policy "website can submit data requests" on public.data_requests
  for insert to anon
  with check (status = 'received' and verified_at is null and completed_at is null);

-- ── anonymous cookie choices: random id, choice, version — no IP, no identity ──
create table if not exists public.cookie_consent_log (
  id         uuid primary key,
  created_at timestamptz not null default now(),
  analytics  boolean not null,
  version    text not null check (char_length(version) <= 40)
);
alter table public.cookie_consent_log enable row level security;
drop policy if exists "website can log cookie choices" on public.cookie_consent_log;
create policy "website can log cookie choices" on public.cookie_consent_log for insert to anon with check (true);

-- ── audit log: append-only, no personal data, invisible to the public key ──
create table if not exists public.audit_log (
  id           bigint generated always as identity primary key,
  at           timestamptz not null default now(),
  actor        text not null,
  action       text not null,
  target_table text,
  target_ref   text,
  affected     integer,
  note         text check (note is null or char_length(note) <= 500)
);
alter table public.audit_log enable row level security; -- no policies: anon/authenticated have no access

create or replace function public.audit_log_append_only() returns trigger language plpgsql as $$
begin
  raise exception 'audit_log is append-only';
end;
$$;
drop trigger if exists audit_log_append_only on public.audit_log;
create trigger audit_log_append_only before update or delete on public.audit_log
  for each row execute function public.audit_log_append_only();

-- ── least privilege on top of RLS: the public key can only insert ──
revoke all on public.early_access, public.parent_consents, public.data_requests, public.cookie_consent_log, public.audit_log from anon, authenticated;
grant insert on public.early_access, public.parent_consents, public.data_requests, public.cookie_consent_log to anon;
