-- ══════════════════════════════════════════════════════════════
-- ARDOC – Citizen Science: Bestimmungsvorschläge zu öffentlichen Funden
-- Im Supabase-SQL-Editor ausführen.
-- Ehrenamtliche/Lernende schlagen Bestimmungen vor; die Fund-Eigentümer
-- (Fachleute) bestätigen oder lehnen ab. Vorschläge sind nur für ÖFFENTLICHE
-- Funde möglich.
-- ══════════════════════════════════════════════════════════════

create table if not exists public.find_suggestions (
  id uuid primary key default gen_random_uuid(),
  find_id bigint not null references public.finds(id) on delete cascade,
  suggested_type text,
  suggested_material text,
  suggested_epoch text,
  note text,
  author_name text,
  author_id uuid references auth.users(id) on delete set null,
  status text not null default 'offen',  -- offen | bestaetigt | abgelehnt
  created_at timestamptz not null default now()
);

create index if not exists idx_find_suggestions_find on public.find_suggestions(find_id);

alter table public.find_suggestions enable row level security;

-- INSERT: jede:r darf vorschlagen, aber nur für öffentliche Funde.
drop policy if exists "Anyone can suggest on public finds" on public.find_suggestions;
create policy "Anyone can suggest on public finds"
  on public.find_suggestions for insert
  with check (
    exists (select 1 from public.finds f where f.id = find_id and f.is_public = true)
  );

-- SELECT: sichtbar, wenn der Fund öffentlich ist ODER man ihn besitzt.
drop policy if exists "Read suggestions for public or own finds" on public.find_suggestions;
create policy "Read suggestions for public or own finds"
  on public.find_suggestions for select
  using (
    exists (
      select 1 from public.finds f
      where f.id = find_id and (f.is_public = true or f.user_id = auth.uid())
    )
  );

-- UPDATE (Status setzen): nur der Fund-Eigentümer.
drop policy if exists "Owner can review suggestions" on public.find_suggestions;
create policy "Owner can review suggestions"
  on public.find_suggestions for update
  using (
    exists (select 1 from public.finds f where f.id = find_id and f.user_id = auth.uid())
  )
  with check (
    exists (select 1 from public.finds f where f.id = find_id and f.user_id = auth.uid())
  );
