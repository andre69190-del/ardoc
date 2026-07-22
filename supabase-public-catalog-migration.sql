-- ══════════════════════════════════════════════════════════════
-- ARDOC – Öffentliche Fundkataloge (idempotent)
-- Im SQL-Editor des Supabase-Projekts ausführen (SQL Editor -> New query).
-- Voraussetzung: supabase-migration.sql (Tabelle finds) wurde eingespielt.
-- ══════════════════════════════════════════════════════════════

-- Veröffentlichen-Flag pro Fund (Standard: privat)
alter table public.finds add column if not exists is_public boolean not null default false;
create index if not exists idx_finds_public on public.finds(is_public) where is_public;

-- Öffentliches Lesen: anonyme UND eingeloggte Besucher dürfen veröffentlichte
-- Funde sehen. Diese Policy wird mit den bestehenden (eigene/Gruppen-Funde)
-- ODER-verknüpft – sie öffnet also nur zusätzlich die als öffentlich markierten.
drop policy if exists "public read published finds" on public.finds;
create policy "public read published finds" on public.finds for select
  to anon, authenticated
  using (is_public = true);

-- Hinweis: Schreiben/Veröffentlichen bleibt dem Eigentümer vorbehalten
-- (geregelt durch die bestehende "update finds"-Policy: user_id = auth.uid()).
-- Fotos liegen weiterhin im privaten Storage-Bucket und sind NICHT öffentlich;
-- der Katalog zeigt Metadaten und Interpretation, keine Bilder.
