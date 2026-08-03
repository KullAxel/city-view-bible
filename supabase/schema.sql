-- City View Bible — run this in Supabase SQL Editor once

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  handle text not null unique,
  created_at timestamptz not null default now(),
  constraint handle_format check (handle ~ '^[a-z0-9._-]{3,24}$')
);

create table if not exists public.studies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  book_id text not null,
  book_name text not null,
  chapter integer not null check (chapter > 0),
  translation_id text not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  study_id uuid not null references public.studies (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  note_type text not null check (note_type in ('quote', 'freeform', 'questions', 'understand')),
  content text not null default '',
  quote_text text,
  verse_start integer,
  verse_end integer,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists studies_user_id_idx on public.studies (user_id, updated_at desc);
create index if not exists studies_public_idx on public.studies (is_public, updated_at desc);
create index if not exists notes_study_id_idx on public.notes (study_id, position);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists studies_set_updated_at on public.studies;
create trigger studies_set_updated_at
before update on public.studies
for each row execute function public.set_updated_at();

drop trigger if exists notes_set_updated_at on public.notes;
create trigger notes_set_updated_at
before update on public.notes
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_handle text;
  final_handle text;
begin
  base_handle := lower(regexp_replace(split_part(coalesce(new.email, 'member'), '@', 1), '[^a-z0-9._-]', '', 'g'));
  if length(base_handle) < 3 then
    base_handle := 'member';
  end if;
  final_handle := substring(base_handle from 1 for 18) || substr(replace(new.id::text, '-', ''), 1, 4);

  insert into public.profiles (id, display_name, handle)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(coalesce(new.email, 'City View Member'), '@', 1)),
    final_handle
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.studies enable row level security;
alter table public.notes enable row level security;

drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
on public.profiles for select
using (true);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
on public.profiles for update
using (auth.uid() = id);

drop policy if exists "Users read own studies" on public.studies;
create policy "Users read own studies"
on public.studies for select
using (auth.uid() = user_id or is_public = true);

drop policy if exists "Users insert own studies" on public.studies;
create policy "Users insert own studies"
on public.studies for insert
with check (auth.uid() = user_id);

drop policy if exists "Users update own studies" on public.studies;
create policy "Users update own studies"
on public.studies for update
using (auth.uid() = user_id);

drop policy if exists "Users delete own studies" on public.studies;
create policy "Users delete own studies"
on public.studies for delete
using (auth.uid() = user_id);

drop policy if exists "Users read notes for visible studies" on public.notes;
create policy "Users read notes for visible studies"
on public.notes for select
using (
  auth.uid() = user_id
  or exists (
    select 1 from public.studies s
    where s.id = notes.study_id and s.is_public = true
  )
);

drop policy if exists "Users insert own notes" on public.notes;
create policy "Users insert own notes"
on public.notes for insert
with check (auth.uid() = user_id);

drop policy if exists "Users update own notes" on public.notes;
create policy "Users update own notes"
on public.notes for update
using (auth.uid() = user_id);

drop policy if exists "Users delete own notes" on public.notes;
create policy "Users delete own notes"
on public.notes for delete
using (auth.uid() = user_id);
