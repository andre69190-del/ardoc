-- ══════════════════════════════════════════════════════════════
-- ARDOC – Stratigraphie / Harris-Matrix (idempotent)
-- Im SQL-Editor des Supabase-Projekts ausführen (SQL Editor -> New query).
-- Voraussetzung: supabase-migration.sql und supabase-groups-migration.sql.
-- ══════════════════════════════════════════════════════════════

-- Befunde (Kontexte). id wird vom Client als UUID erzeugt, damit lokale
-- (IndexedDB) und Cloud-Datensätze dieselbe Kennung haben.
create table if not exists public.contexts (
  id          uuid primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  group_id    uuid references public.groups(id) on delete set null,
  number      text,
  type        text,
  description text,
  created_at  timestamptz default now()
);
create index if not exists idx_contexts_user  on public.contexts(user_id);
create index if not exists idx_contexts_group on public.contexts(group_id);

-- Stratigraphische Beziehungen: upper_id liegt ÜBER lower_id
-- (upper ist später entstanden / liegt höher in der Abfolge).
create table if not exists public.context_relations (
  id        uuid primary key,
  user_id   uuid not null references auth.users(id) on delete cascade,
  group_id  uuid references public.groups(id) on delete set null,
  upper_id  uuid not null references public.contexts(id) on delete cascade,
  lower_id  uuid not null references public.contexts(id) on delete cascade,
  created_at timestamptz default now()
);
create index if not exists idx_relations_user on public.context_relations(user_id);

-- ── Row Level Security (eigene ODER Gruppen-Befunde, wie bei finds) ──
alter table public.contexts          enable row level security;
alter table public.context_relations enable row level security;

drop policy if exists "view contexts"   on public.contexts;
drop policy if exists "insert contexts" on public.contexts;
drop policy if exists "update contexts" on public.contexts;
drop policy if exists "delete contexts" on public.contexts;
create policy "view contexts" on public.contexts for select
  using (user_id = auth.uid() or (group_id is not null and public.is_group_member(group_id)));
create policy "insert contexts" on public.contexts for insert
  with check (user_id = auth.uid());
create policy "update contexts" on public.contexts for update
  using (user_id = auth.uid() or (group_id is not null and public.my_group_role(group_id) in ('admin','editor')));
create policy "delete contexts" on public.contexts for delete
  using (user_id = auth.uid() or (group_id is not null and public.my_group_role(group_id) = 'admin'));

drop policy if exists "view relations"   on public.context_relations;
drop policy if exists "insert relations" on public.context_relations;
drop policy if exists "delete relations" on public.context_relations;
create policy "view relations" on public.context_relations for select
  using (user_id = auth.uid() or (group_id is not null and public.is_group_member(group_id)));
create policy "insert relations" on public.context_relations for insert
  with check (user_id = auth.uid());
create policy "delete relations" on public.context_relations for delete
  using (user_id = auth.uid() or (group_id is not null and public.my_group_role(group_id) in ('admin','editor')));
