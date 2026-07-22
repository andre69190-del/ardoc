-- ══════════════════════════════════════════════════════════════
-- ARDOC – Vollständiger Spalten-Abgleich der Tabelle public.finds
-- Im Supabase-SQL-Editor ausführen. Idempotent (mehrfaches Ausführen schadet nicht).
--
-- Behebt Fehler wie: PGRST204 „Could not find the '…' column of 'finds'".
-- Legt ALLE Spalten an, die die App beim Speichern/Synchronisieren erwartet.
-- Ersetzt frühere Teil-Migrationen (epoch/paradata sind hier enthalten).
-- ══════════════════════════════════════════════════════════════

-- Ansprache / Klassifikation
alter table public.finds add column if not exists context_type      text;
alter table public.finds add column if not exists find_category     text;
alter table public.finds add column if not exists epoch             text;

-- Datierung
alter table public.finds add column if not exists dating_method     text;
alter table public.finds add column if not exists dating_certainty  text;

-- Paradata (Deutungsprozess)
alter table public.finds add column if not exists interp_confidence text;
alter table public.finds add column if not exists interp_alt        text;

-- Maße / Verortung
alter table public.finds add column if not exists elevation_m       double precision;
alter table public.finds add column if not exists depth_cm          double precision;
alter table public.finds add column if not exists latitude          double precision;
alter table public.finds add column if not exists longitude         double precision;
-- Lage-Genauigkeit (±m), Mess-Methode und Koordinatensystem (Paradata)
alter table public.finds add column if not exists gps_accuracy_m    double precision;
alter table public.finds add column if not exists coord_method      text;
alter table public.finds add column if not exists coord_crs         text;
-- Anpassungen / Passscherben (verwandte Funde, Inventarnummern)
alter table public.finds add column if not exists joins             jsonb default '[]'::jsonb;

-- Menge / Proben / Lager
alter table public.finds add column if not exists quantity          integer;
alter table public.finds add column if not exists is_sample         boolean default false;
alter table public.finds add column if not exists sample_type       text;
alter table public.finds add column if not exists storage_location  text;

-- Munsell-Bodenfarbe (strukturiert, z. B. "10YR 5/3 (braun)")
alter table public.finds add column if not exists munsell           text;

-- Verknüpfungen / Zusatz
alter table public.finds add column if not exists context_id        text;
alter table public.finds add column if not exists model_url         text;
alter table public.finds add column if not exists custom            jsonb default '{}'::jsonb;
alter table public.finds add column if not exists group_id          uuid;

-- Sonstige (falls in der Basistabelle nicht vorhanden)
alter table public.finds add column if not exists finder            text;
alter table public.finds add column if not exists status            text;
alter table public.finds add column if not exists color             text;
alter table public.finds add column if not exists surface           text;
alter table public.finds add column if not exists notes             text;
alter table public.finds add column if not exists photos            jsonb default '[]'::jsonb;

-- ── Stratigraphie: Befunde (contexts) + Beziehungen (context_relations) ──
-- Phase + absolute Datierung (TPQ/TAQ) am Befund
alter table public.contexts add column if not exists phase   text;
alter table public.contexts add column if not exists period  text;
alter table public.contexts add column if not exists tpq     integer;
alter table public.contexts add column if not exists taq     integer;
-- Beziehungstyp (super/same) + Unsicherheit
alter table public.context_relations add column if not exists kind      text default 'super';
alter table public.context_relations add column if not exists uncertain boolean default false;

-- ── Survey / Feldbegehung (Prospektion) ──
create table if not exists public.survey_units (
  id uuid primary key,
  user_id uuid references auth.users(id) on delete cascade,
  group_id uuid,
  number text,
  date date,
  surveyor text,
  method text,
  visibility numeric,
  landuse text,
  area_ha numeric,
  latitude double precision,
  longitude double precision,
  find_count integer,
  find_categories text,
  notes text,
  created_at timestamptz default now()
);
alter table public.survey_units enable row level security;
do $$
begin
  create policy "survey_units own rows" on public.survey_units
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
exception when duplicate_object then null;
end $$;

-- Realtime für Live-Updates auf mehreren Geräten aktivieren (idempotent).
do $$
begin
  begin
    alter publication supabase_realtime add table public.finds;
  exception when duplicate_object then null; when undefined_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.survey_units;
  exception when duplicate_object then null; when undefined_object then null;
  end;
end $$;

-- PostgREST-Schema-Cache neu laden, damit die neuen Spalten sofort gelten.
notify pgrst, 'reload schema';
