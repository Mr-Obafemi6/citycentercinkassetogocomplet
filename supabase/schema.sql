-- ============================================================
--  City Center Hôtel — schéma Supabase
--  Exécuter ce fichier dans Supabase → SQL Editor.
--  Puis exécuter supabase/seed.sql pour le contenu initial.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Tables ----------

create table if not exists public.rooms (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique,
  name_fr     text not null,
  name_en     text,
  tag_fr      text,
  tag_en      text,
  type_fr     text default 'Chambre',
  type_en     text,
  guests      integer default 2,
  price       integer,
  eq_fr       text,
  eq_en       text,
  desc_fr     text,
  desc_en     text,
  photos      text[] not null default '{}',
  featured    boolean not null default false,
  published   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id          uuid primary key default gen_random_uuid(),
  src         text not null,
  thumb       text,
  category_fr text not null default 'Galerie',
  category_en text,
  caption_fr  text,
  caption_en  text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null,
  phone       text,
  subject     text,
  message     text not null,
  lang        text not null default 'fr',
  status      text not null default 'nouveau'
              check (status in ('nouveau', 'lu', 'traite', 'archive')),
  created_at  timestamptz not null default now()
);

create table if not exists public.reservations (
  id          uuid primary key default gen_random_uuid(),
  name        text,
  email       text,
  phone       text,
  check_in    date,
  check_out   date,
  adults      integer default 2,
  children    integer default 0,
  room_name   text,
  message     text,
  lang        text not null default 'fr',
  status      text not null default 'nouvelle'
              check (status in ('nouvelle', 'confirmee', 'annulee')),
  created_at  timestamptz not null default now()
);

create table if not exists public.settings (
  key         text primary key,
  value       text,
  updated_at  timestamptz not null default now()
);

-- ---------- Index ----------

create index if not exists rooms_published_idx on public.rooms (published, sort_order);
create index if not exists gallery_items_order_idx on public.gallery_items (sort_order, created_at);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);
create index if not exists contact_messages_status_idx on public.contact_messages (status);
create index if not exists reservations_created_idx on public.reservations (created_at desc);
create index if not exists reservations_status_idx on public.reservations (status);

-- ---------- updated_at automatique ----------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists rooms_set_updated_at on public.rooms;
create trigger rooms_set_updated_at
  before update on public.rooms
  for each row execute function public.set_updated_at();

drop trigger if exists settings_set_updated_at on public.settings;
create trigger settings_set_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();

-- ---------- Sécurité (Row Level Security) ----------
-- Lecture publique du contenu du site.
-- Écriture et lecture des données privées réservées aux utilisateurs connectés.

alter table public.rooms            enable row level security;
alter table public.gallery_items    enable row level security;
alter table public.contact_messages enable row level security;
alter table public.reservations     enable row level security;
alter table public.settings         enable row level security;

-- Chambres
drop policy if exists "rooms public read"  on public.rooms;
create policy "rooms public read"
  on public.rooms for select
  to anon, authenticated
  using (published = true);

drop policy if exists "rooms admin all" on public.rooms;
create policy "rooms admin all"
  on public.rooms for all
  to authenticated
  using (true)
  with check (true);

-- Galerie
drop policy if exists "gallery public read" on public.gallery_items;
create policy "gallery public read"
  on public.gallery_items for select
  to anon, authenticated
  using (true);

drop policy if exists "gallery admin all" on public.gallery_items;
create policy "gallery admin all"
  on public.gallery_items for all
  to authenticated
  using (true)
  with check (true);

-- Paramètres
drop policy if exists "settings public read" on public.settings;
create policy "settings public read"
  on public.settings for select
  to anon, authenticated
  using (true);

drop policy if exists "settings admin all" on public.settings;
create policy "settings admin all"
  on public.settings for all
  to authenticated
  using (true)
  with check (true);

-- Messages de contact : le public peut écrire, seul l'admin peut lire.
drop policy if exists "messages public insert" on public.contact_messages;
create policy "messages public insert"
  on public.contact_messages for insert
  to anon, authenticated
  with check (true);

drop policy if exists "messages admin read" on public.contact_messages;
create policy "messages admin read"
  on public.contact_messages for select
  to authenticated
  using (true);

drop policy if exists "messages admin update" on public.contact_messages;
create policy "messages admin update"
  on public.contact_messages for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "messages admin delete" on public.contact_messages;
create policy "messages admin delete"
  on public.contact_messages for delete
  to authenticated
  using (true);

-- Réservations : le public peut écrire, seul l'admin peut lire.
drop policy if exists "reservations public insert" on public.reservations;
create policy "reservations public insert"
  on public.reservations for insert
  to anon, authenticated
  with check (true);

drop policy if exists "reservations admin read" on public.reservations;
create policy "reservations admin read"
  on public.reservations for select
  to authenticated
  using (true);

drop policy if exists "reservations admin update" on public.reservations;
create policy "reservations admin update"
  on public.reservations for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "reservations admin delete" on public.reservations;
create policy "reservations admin delete"
  on public.reservations for delete
  to authenticated
  using (true);

-- ---------- Stockage des images ----------
-- Bucket public « media » : lecture libre, téléversement réservé à l'admin.

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media public read" on storage.objects;
create policy "media public read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media');

drop policy if exists "media admin update" on storage.objects;
create policy "media admin update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media')
  with check (bucket_id = 'media');

drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media');
