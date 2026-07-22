# ARDOC – Lizenz & kommerzieller Betrieb

Diese Anleitung richtet sich an euch als **Anbieter** (Betreiber/Verkäufer von ARDOC).

## Modell

Pro Deployment (= pro Kunde/Tenant) gibt es **eine Lizenz** in der Datenbank
(Tabelle `license`):

- `valid_until` – bezahlt bis zu diesem Datum
- `grace_months` – **Kulanzzeit in Monaten** nach `valid_until` (pro Kunde frei änderbar)

Die App ist nutzbar bis **`valid_until` + `grace_months`**. Danach erscheint ein
**Sperr-Bildschirm** („Lizenz nicht aktiv") – der **Datenexport bleibt aber immer
möglich** (kein Aussperren von den eigenen Daten, DSGVO-konform).

> Aktuell ist `grace_months = 999` gesetzt → praktisch keine Sperre. Damit könnt ihr
> jetzt gefahrlos starten und die Werte später pro Kunde anpassen.

## Einrichtung

Migrationen im Supabase-SQL-Editor ausführen:

1. `supabase-license-migration.sql` – legt Tabelle + Statusfunktionen an (Pflicht).
2. `supabase-license-enforce.sql` – **optional**, aber empfohlen fürs Self-Hosting:
   bindet den Zugriff auf Funddaten direkt an die Lizenz (lässt sich im Frontend nicht
   umgehen). Mit `grace_months = 999` ändert das aktuell nichts am Verhalten.

## Lizenz verwalten (Supabase → Table Editor → `license`, oder per SQL)

```sql
-- Lizenz verlängern (bezahlt bis):
update public.license set valid_until = '2027-06-01';

-- Kulanzzeit pro Kunde setzen (z.B. 1 Monat):
update public.license set grace_months = 1;

-- Kunde zahlt nicht → sofort sperren:
update public.license set valid_until = now() - interval '1 day', grace_months = 0;

-- Lizenznehmer-Name (erscheint im Sperr-Bildschirm):
update public.license set customer = 'Universität Musterstadt';
```

Die Sperre greift beim nächsten App-Start bzw. „Lizenz erneut prüfen". Bei aktiver
harter Durchsetzung (`...enforce.sql`) liefert die Datenbank zusätzlich keine Funde
mehr – unabhängig vom Frontend.

## Die zwei Geschäftsmodelle

**A) Ihr hostet (SaaS / Managed) – empfohlen.** Höchste Sicherheit: ihr kontrolliert
Datenbank und Deployment. Nicht-Zahlung → `valid_until`/`grace_months` anpassen oder
Tenant pausieren. Einfach, planbar, voll durchsetzbar.

**B) Kunde hostet selbst.** Nur sinnvoll mit `supabase-license-enforce.sql` (harte
Durchsetzung). Hinweis: Hat der Kunde **auch die Datenbank** selbst in der Hand, ist
keine Technik 100 % manipulationssicher – der **Vertrag** ist dann das eigentliche
Rückgrat.

## Wichtige Hinweise

- **Kein „Bricking" der Daten:** Der Export bleibt im Sperrzustand aktiv. Das ist
  bewusst so und rechtlich wichtig.
- **Remote-Deaktivierung ist rechtlich sensibel.** Regelt Abo, Kündigung und Folgen
  bei Nichtzahlung klar im Vertrag und lasst die Bedingungen **anwaltlich prüfen**.
- **Fail-open:** Ist die Lizenz-Migration (noch) nicht eingespielt oder die DB nicht
  erreichbar, gilt die App als gültig lizenziert – so kann nie versehentlich gesperrt
  werden.
