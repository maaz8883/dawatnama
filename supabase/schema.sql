-- Dawatnama database schema (Phase 2).
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- It is safe to run again: it drops and recreates only its own functions, triggers and policies.

-- ---------------------------------------------------------------------------
-- Invitations: one row per invitation a customer creates.
-- ---------------------------------------------------------------------------
create table if not exists public.invitations (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  design_slug  text not null check (char_length(design_slug) between 1 and 60),
  -- Public link code, e.g. dawatnama.vercel.app/i/3f9a0c21b7. Random, so links cannot be guessed.
  code         text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
  data         jsonb not null,
  -- Only the business (Table Editor or service key) can set paid; customers cannot.
  paid         boolean not null default false,
  status       text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  -- Optional: after this time the public link stops working. Null = no expiry.
  expires_at   timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint data_is_object check (jsonb_typeof(data) = 'object'),
  constraint data_size check (pg_column_size(data) < 20000)
);

create index if not exists invitations_user_id_idx on public.invitations (user_id);

-- ---------------------------------------------------------------------------
-- Guard rails: customers may edit their invitation's content, but not
-- mark it paid, change its owner or link code, or publish before payment.
-- Requests from the website run as the 'authenticated' role; the Supabase
-- Table Editor and service key run as other roles and are not restricted.
-- ---------------------------------------------------------------------------
create or replace function public.invitations_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  is_customer boolean := current_user in ('authenticated', 'anon');
begin
  if tg_op = 'INSERT' then
    if is_customer then
      new.user_id      := auth.uid();
      new.paid         := false;
      new.status       := 'draft';
      new.published_at := null;
      new.expires_at   := null;
      new.code         := substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
    end if;
    return new;
  end if;

  -- UPDATE
  if is_customer then
    new.id         := old.id;
    new.user_id    := old.user_id;
    new.code       := old.code;
    new.paid       := old.paid;
    new.expires_at := old.expires_at;
    new.created_at := old.created_at;
    if new.status = 'published' and old.status <> 'published' and not old.paid then
      raise exception 'Payment has not been confirmed for this invitation yet'
        using errcode = 'P0001';
    end if;
    if new.status = 'draft' and old.status = 'published' then
      -- Customers cannot take a card offline themselves; ask the business.
      new.status := old.status;
    end if;
  end if;

  if new.status = 'published' and old.status <> 'published' then
    new.published_at := now();
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists invitations_guard on public.invitations;
create trigger invitations_guard
  before insert or update on public.invitations
  for each row execute function public.invitations_guard();

-- ---------------------------------------------------------------------------
-- Row level security: each customer sees and edits only their own rows.
-- ---------------------------------------------------------------------------
alter table public.invitations enable row level security;

revoke all on public.invitations from anon;
grant select, insert, update, delete on public.invitations to authenticated;

drop policy if exists "own invitations: read"   on public.invitations;
drop policy if exists "own invitations: create" on public.invitations;
drop policy if exists "own invitations: edit"   on public.invitations;
drop policy if exists "own drafts: delete"      on public.invitations;

create policy "own invitations: read" on public.invitations
  for select to authenticated using (user_id = (select auth.uid()));

create policy "own invitations: create" on public.invitations
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "own invitations: edit" on public.invitations
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own drafts: delete" on public.invitations
  for delete to authenticated using (user_id = (select auth.uid()) and status = 'draft' and not paid);

-- ---------------------------------------------------------------------------
-- Public read: guests open one published invitation by its code.
-- There is no way to list invitations; you must know the code.
-- ---------------------------------------------------------------------------
create or replace function public.get_invitation(p_code text)
returns table (design_slug text, data jsonb, code text)
language sql
stable
security definer
set search_path = ''
as $$
  select i.design_slug, i.data, i.code
  from public.invitations i
  where i.code = p_code
    and i.status = 'published'
    and (i.expires_at is null or i.expires_at > now());
$$;

revoke all on function public.get_invitation(text) from public;
grant execute on function public.get_invitation(text) to anon, authenticated;
