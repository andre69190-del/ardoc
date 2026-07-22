-- ══════════════════════════════════════════════════════════════
-- ARDOC – Änderungs-Historie / Audit-Log (R2, idempotent)
-- Protokolliert Anlegen/Ändern/Löschen von Funden. Im SQL-Editor ausführen.
-- Voraussetzung: supabase-migration.sql (+ groups für die Sichtbarkeit).
-- ══════════════════════════════════════════════════════════════

create table if not exists public.audit_log (
  id         bigserial primary key,
  table_name text,
  row_id     text,
  action     text,           -- INSERT | UPDATE | DELETE
  user_id    uuid,
  group_id   uuid,
  summary    text,
  changed_at timestamptz default now()
);
create index if not exists idx_audit_row on public.audit_log(row_id);

alter table public.audit_log enable row level security;
drop policy if exists "view audit" on public.audit_log;
-- Sichtbar: eigene Aktionen ODER Aktionen in einer Gruppe, in der man Mitglied ist.
create policy "view audit" on public.audit_log for select
  using (user_id = auth.uid()
         or (group_id is not null and public.is_group_member(group_id)));

-- Trigger-Funktion: schreibt je Änderung eine Zeile.
create or replace function public.log_find_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if TG_OP = 'INSERT' then
    insert into public.audit_log(table_name,row_id,action,user_id,group_id,summary)
      values('finds', NEW.id::text, 'INSERT', uid, NEW.group_id, 'Fund angelegt: '||coalesce(NEW.inventory_number,''));
    return NEW;
  elsif TG_OP = 'UPDATE' then
    insert into public.audit_log(table_name,row_id,action,user_id,group_id,summary)
      values('finds', NEW.id::text, 'UPDATE', uid, NEW.group_id,
        'Fund geändert: '||coalesce(NEW.inventory_number,'')||
        case when NEW.status is distinct from OLD.status then ' · Status → '||coalesce(NEW.status,'') else '' end||
        case when NEW.storage_location is distinct from OLD.storage_location then ' · Lagerort → '||coalesce(NEW.storage_location,'') else '' end);
    return NEW;
  elsif TG_OP = 'DELETE' then
    insert into public.audit_log(table_name,row_id,action,user_id,group_id,summary)
      values('finds', OLD.id::text, 'DELETE', uid, OLD.group_id, 'Fund gelöscht: '||coalesce(OLD.inventory_number,''));
    return OLD;
  end if;
  return null;
end; $$;

drop trigger if exists trg_find_audit on public.finds;
create trigger trg_find_audit
  after insert or update or delete on public.finds
  for each row execute function public.log_find_change();
