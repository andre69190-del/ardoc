-- ══════════════════════════════════════════════════════════════
-- ARDOC – Feldarbeit-Erweiterungen (idempotent)
-- Verbleib/Lagerort & Proben (R1), benutzerdefinierte Felder (R5),
-- Verknüpfung Fund ↔ Befund (R6). Im SQL-Editor ausführen.
-- Voraussetzung: supabase-migration.sql und supabase-stratigraphy-migration.sql.
-- ══════════════════════════════════════════════════════════════

-- R1: Verbleib/Lagerort und Proben
alter table public.finds add column if not exists storage_location text;   -- z.B. "Magazin Regal 3, Kiste 12"
alter table public.finds add column if not exists is_sample boolean default false;
alter table public.finds add column if not exists sample_type text;        -- Boden, Holzkohle (¹⁴C), Sediment …

-- R5: benutzerdefinierte Felder (projektspezifisch) – Werte als JSON
alter table public.finds add column if not exists custom jsonb default '{}'::jsonb;

-- R6: Fund ↔ Befund (Single-Context-Verknüpfung)
alter table public.finds add column if not exists context_id uuid references public.contexts(id) on delete set null;
create index if not exists idx_finds_context on public.finds(context_id);
