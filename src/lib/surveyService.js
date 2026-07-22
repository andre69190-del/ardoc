import { supabase } from './supabase';
import db from '../db';

/**
 * ARDOC – Survey / Feldbegehung (Prospektion).
 * Begehungseinheiten (z.B. Transekte, Quadranten) mit Oberflächenfunden.
 * Lokal-first (IndexedDB, offline). Mit Konto zusätzlich Supabase-Sync.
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

function num(v) {
  return v === '' || v == null || Number.isNaN(Number(v)) ? null : Number(v);
}

async function pullFromCloud() {
  const { data, error } = await supabase.from('survey_units').select('*');
  if (error || !data) return;
  await db.surveyUnits.clear();
  await db.surveyUnits.bulkPut(
    data.map((u) => ({
      id: u.id, number: u.number, date: u.date, surveyor: u.surveyor,
      method: u.method, visibility: u.visibility ?? null, landuse: u.landuse,
      areaHa: u.area_ha ?? null, latitude: u.latitude ?? null, longitude: u.longitude ?? null,
      findCount: u.find_count ?? null, findCategories: u.find_categories, notes: u.notes,
      createdAt: u.created_at,
    }))
  );
}

export async function loadSurvey(isAuthed) {
  if (isAuthed && isOnline()) {
    try { await pullFromCloud(); } catch (err) { console.warn('[ARDOC] Survey-Pull:', err); }
  }
  return db.surveyUnits.orderBy('createdAt').reverse().toArray();
}

export async function addSurveyUnit(data, isAuthed) {
  const id = uuid();
  const row = {
    id,
    number: (data.number || '').trim(),
    date: data.date || new Date().toISOString().split('T')[0],
    surveyor: (data.surveyor || '').trim(),
    method: data.method || '',
    visibility: num(data.visibility),
    landuse: (data.landuse || '').trim(),
    areaHa: num(data.areaHa),
    latitude: num(data.latitude),
    longitude: num(data.longitude),
    findCount: num(data.findCount),
    findCategories: (data.findCategories || '').trim(),
    notes: (data.notes || '').trim(),
    createdAt: new Date().toISOString(),
  };
  await db.surveyUnits.put(row);
  if (isAuthed && isOnline()) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from('survey_units').insert({
        id, user_id: user.id, number: row.number, date: row.date, surveyor: row.surveyor,
        method: row.method, visibility: row.visibility, landuse: row.landuse, area_ha: row.areaHa,
        latitude: row.latitude, longitude: row.longitude, find_count: row.findCount,
        find_categories: row.findCategories, notes: row.notes,
      });
      if (error) console.warn('[ARDOC] Survey-Sync:', error);
    } catch (err) { console.warn(err); }
  }
  return row;
}

export async function deleteSurveyUnit(id, isAuthed) {
  await db.surveyUnits.delete(id);
  if (isAuthed && isOnline()) {
    try { await supabase.from('survey_units').delete().eq('id', id); } catch (err) { console.warn(err); }
  }
}

export function exportSurveyCsv(units) {
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const head = 'Nummer;Datum;Begeher:in;Methode;Sichtbarkeit (%);Bodennutzung;Fläche (ha);Breitengrad;Längengrad;Fundzahl;Fundkategorien;Bemerkungen';
  const rows = units.map((u) => [
    u.number, u.date, u.surveyor, u.method, u.visibility, u.landuse, u.areaHa,
    u.latitude, u.longitude, u.findCount, u.findCategories, u.notes,
  ].map(esc).join(';'));
  return '﻿' + [head, ...rows].join('\r\n');
}
