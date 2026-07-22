-- ══════════════════════════════════════════════════════════════
-- ARDOC – Nachtrag: fehlende Fund-Spalten (idempotent)
-- Im SQL-Editor des Supabase-Projekts ausführen (SQL Editor -> New query).
-- Behebt den Katalog-Fehler „column finds.epoch / find_category does not exist"
-- und sorgt dafür, dass Epoche, Fundgattung und Befundtyp auch in der Cloud
-- gespeichert und synchronisiert werden.
-- Voraussetzung: supabase-migration.sql (Tabelle finds) wurde eingespielt.
-- ══════════════════════════════════════════════════════════════

alter table public.finds add column if not exists epoch text;
alter table public.finds add column if not exists find_category text;
alter table public.finds add column if not exists context_type text;

-- Paradata (Dokumentation des Deutungsprozesses):
alter table public.finds add column if not exists interp_confidence text;
alter table public.finds add column if not exists interp_alt text;
