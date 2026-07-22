-- ══════════════════════════════════════════════════════════════
-- ARDOC – Lizenz / Zahlungsabsicherung (idempotent)
-- Im SQL-Editor des Supabase-Projekts ausführen.
--
-- Modell: EINE Lizenz pro Deployment (= pro Kunde/Tenant).
--   valid_until   = bezahlt bis zu diesem Datum
--   grace_months  = Kulanzzeit in Monaten NACH valid_until (pro Kunde änderbar)
-- Die App ist nutzbar bis  valid_until + grace_months.  Danach: Sperr-Bildschirm
-- (Datenexport bleibt möglich). grace_months ist hier auf 999 gesetzt -> aktuell
-- praktisch keine Sperre.
-- ══════════════════════════════════════════════════════════════

create table if not exists public.license (
  id           boolean primary key default true,         -- Singleton: nur eine Zeile
  customer     text,
  valid_until  timestamptz not null default now(),
  grace_months integer not null default 999,
  updated_at   timestamptz default now(),
  constraint license_singleton check (id)
);

-- Standard-Lizenzzeile anlegen (falls noch keine vorhanden)
insert into public.license (id, customer, valid_until, grace_months)
  values (true, 'Standard', now(), 999)
  on conflict (id) do nothing;

-- Status als JSON (vom Frontend per rpc('license_status') gelesen).
create or replace function public.license_status()
returns json language sql security definer stable set search_path = public as $$
  select case
    when not exists (select 1 from public.license) then
      json_build_object('isValid', true, 'validUntil', null, 'graceMonths', null,
                        'effectiveUntil', null, 'customer', null)
    else (
      select json_build_object(
        'isValid',       now() <= (valid_until + make_interval(months => grace_months)),
        'validUntil',    valid_until,
        'graceMonths',   grace_months,
        'effectiveUntil',valid_until + make_interval(months => grace_months),
        'customer',      customer
      ) from public.license limit 1)
  end;
$$;

-- Boolean-Variante (für optionale RLS-Durchsetzung). Fail-open, falls keine Zeile.
create or replace function public.license_valid()
returns boolean language sql security definer stable set search_path = public as $$
  select case
    when not exists (select 1 from public.license) then true
    else (select now() <= (valid_until + make_interval(months => grace_months))
          from public.license limit 1)
  end;
$$;

grant execute on function public.license_status() to anon, authenticated;
grant execute on function public.license_valid() to anon, authenticated;

-- Lizenzstatus ist lesbar; ändern darf nur die Service-Role (Supabase-Dashboard).
alter table public.license enable row level security;
drop policy if exists "read license" on public.license;
create policy "read license" on public.license for select to anon, authenticated using (true);
-- Bewusst KEINE insert/update/delete-Policy: valid_until / grace_months werden im
-- Dashboard (Table Editor -> license) bzw. per Service-Role gesetzt.

-- ── So verwaltest du Kunden ───────────────────────────────────
--   Lizenz verlängern:   update public.license set valid_until = '2027-06-01';
--   Kulanz je Kunde:     update public.license set grace_months = 1;   (z.B. 1 Monat)
--   Sofort sperren:      update public.license set valid_until = now() - interval '1 day',
--                                                   grace_months = 0;
