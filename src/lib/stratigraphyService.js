import { supabase } from './supabase';
import db from '../db';
import { ti } from '../i18n/i18n';

/**
 * ARDOC – Stratigraphie (Befunde + Harris-Matrix-Beziehungen)
 * Lokal-first: alles liegt in IndexedDB (funktioniert offline). Mit Konto werden
 * Befunde und Beziehungen zusätzlich mit Supabase synchronisiert. Die id ist eine
 * client-erzeugte UUID, damit lokale und Cloud-Datensätze identisch sind.
 *
 * Beziehungstypen (kind):
 *   'super' – upperId liegt ÜBER lowerId (Superposition; upper ist später/höher).
 *   'same'  – gleichzeitig / „same as" (= identischer/zeitgleicher Befund); Richtung egal.
 * uncertain – unsichere Beziehung (in der Matrix gestrichelt dargestellt).
 * Befunde haben optional eine phase (Bau-/Nutzungsphase) zur Gruppierung.
 */

function uuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function isOnline() {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

async function pullFromCloud() {
  const { data: ctx, error: e1 } = await supabase.from('contexts').select('*');
  if (!e1 && ctx) {
    await db.contexts.clear();
    await db.contexts.bulkPut(
      ctx.map((c) => ({
        id: c.id, number: c.number, type: c.type, description: c.description,
        phase: c.phase || '', period: c.period || '',
        tpq: c.tpq ?? null, taq: c.taq ?? null,
        groupId: c.group_id || null, createdAt: c.created_at,
      }))
    );
  }
  const { data: rel, error: e2 } = await supabase.from('context_relations').select('*');
  if (!e2 && rel) {
    await db.contextRelations.clear();
    await db.contextRelations.bulkPut(
      rel.map((r) => ({
        id: r.id, upperId: r.upper_id, lowerId: r.lower_id,
        kind: r.kind || 'super', uncertain: !!r.uncertain, groupId: r.group_id || null,
      }))
    );
  }
}

export async function loadStratigraphy(isAuthed) {
  if (isAuthed && isOnline()) {
    try { await pullFromCloud(); } catch (err) { console.warn('[ARDOC] Stratigraphie-Pull:', err); }
  }
  const contexts = await db.contexts.orderBy('createdAt').toArray();
  const relations = await db.contextRelations.toArray();
  return { contexts, relations };
}

export async function addContext({ number, type, description, phase, period, tpq, taq, groupId }, isAuthed) {
  const id = uuid();
  const num = (v) => (v === '' || v == null || Number.isNaN(Number(v)) ? null : Number(v));
  const row = {
    id, number: (number || '').trim(), type: type || '', description: (description || '').trim(),
    phase: (phase || '').trim(), period: (period || '').trim(), tpq: num(tpq), taq: num(taq),
    groupId: groupId || null, createdAt: new Date().toISOString(),
  };
  await db.contexts.put(row);
  if (isAuthed && isOnline()) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from('contexts').insert({
        id, user_id: user.id, group_id: row.groupId, number: row.number, type: row.type,
        description: row.description, phase: row.phase, period: row.period, tpq: row.tpq, taq: row.taq,
      });
      if (error) console.warn('[ARDOC] Befund-Sync:', error);
    } catch (err) { console.warn(err); }
  }
  return row;
}

export async function deleteContext(id, isAuthed) {
  await db.contexts.delete(id);
  await db.contextRelations.where('upperId').equals(id).delete();
  await db.contextRelations.where('lowerId').equals(id).delete();
  if (isAuthed && isOnline()) {
    try { await supabase.from('contexts').delete().eq('id', id); } catch (err) { console.warn(err); }
  }
}

/**
 * Beziehung anlegen.
 * @param {string} upperId  bei 'super' der obere (spätere) Befund
 * @param {string} lowerId  bei 'super' der untere (frühere) Befund
 * @param {object} opts     { kind: 'super'|'same', uncertain: boolean, groupId }
 */
export async function addRelation(upperId, lowerId, opts = {}, isAuthed) {
  const kind = opts.kind === 'same' ? 'same' : 'super';
  const uncertain = !!opts.uncertain;
  const groupId = opts.groupId || null;

  if (!upperId || !lowerId || upperId === lowerId) {
    throw new Error(ti('strat.err.same'));
  }
  const existing = await db.contextRelations.toArray();
  // Exakte Dublette (gleiches Paar, gleiche Richtung)
  if (existing.some((r) => r.upperId === upperId && r.lowerId === lowerId)) {
    throw new Error(ti('strat.err.exists'));
  }
  // Inverse Beziehung: bei 'same' egal (symmetrisch) → ebenfalls als Dublette werten;
  // bei 'super' wäre die inverse Richtung ein Widerspruch.
  if (existing.some((r) => r.upperId === lowerId && r.lowerId === upperId)) {
    throw new Error(kind === 'same' ? ti('strat.err.exists') : ti('strat.err.inverse'));
  }

  const id = uuid();
  await db.contextRelations.put({ id, upperId, lowerId, kind, uncertain, groupId });
  if (isAuthed && isOnline()) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from('context_relations').insert({
        id, user_id: user.id, group_id: groupId, upper_id: upperId, lower_id: lowerId,
        kind, uncertain,
      });
      if (error) console.warn('[ARDOC] Beziehung-Sync:', error);
    } catch (err) { console.warn(err); }
  }
  return id;
}

export async function deleteRelation(id, isAuthed) {
  await db.contextRelations.delete(id);
  if (isAuthed && isOnline()) {
    try { await supabase.from('context_relations').delete().eq('id', id); } catch (err) { console.warn(err); }
  }
}

/**
 * Exportiert die Stratigraphie als ZIP mit zwei CSV-Dateien:
 * Befundliste (inkl. Phase/Periode/TPQ/TAQ) und die stratigraphischen
 * Beziehungen (oben/unten, Typ, Unsicherheit) – als nachnutzbare Daten,
 * nicht nur als Bild. Gibt einen Blob zurück.
 */
export async function exportStratigraphyZip(contexts, relations) {
  const { default: JSZip } = await import('jszip');
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const nameOf = (id) => { const c = contexts.find((x) => x.id === id); return c ? (c.number || c.type || id) : id; };

  const ctxCsv = '﻿' + [
    'Nummer;Befundtyp;Phase;Periode;TPQ;TAQ;Beschreibung',
    ...contexts.map((c) => [c.number, c.type, c.phase, c.period, c.tpq, c.taq, c.description].map(esc).join(';')),
  ].join('\r\n');

  const relCsv = '﻿' + [
    'Befund_A;Beziehung;Befund_B;Unsicher',
    ...relations.map((r) => [
      nameOf(r.upperId),
      r.kind === 'same' ? 'gleichzeitig (=)' : 'liegt über',
      nameOf(r.lowerId),
      r.uncertain ? 'ja' : 'nein',
    ].map(esc).join(';')),
  ].join('\r\n');

  // JSON für Interoperabilität / Nachnutzung (z.B. Bayes-Modellierung, andere Tools)
  const json = JSON.stringify({
    format: 'ardoc-stratigraphy',
    version: 1,
    exported: new Date().toISOString(),
    contexts: contexts.map((c) => ({
      number: c.number, type: c.type, phase: c.phase || '', period: c.period || '',
      tpq: c.tpq ?? null, taq: c.taq ?? null, description: c.description || '',
    })),
    relations: relations.map((r) => ({
      a: nameOf(r.upperId), b: nameOf(r.lowerId),
      kind: r.kind === 'same' ? 'same' : 'over', uncertain: !!r.uncertain,
    })),
  }, null, 2);

  const zip = new JSZip();
  zip.file('Befundliste.csv', ctxCsv);
  zip.file('Stratigraphische_Beziehungen.csv', relCsv);
  zip.file('stratigraphie.json', json);
  return zip.generateAsync({ type: 'blob' });
}
