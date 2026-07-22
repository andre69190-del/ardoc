import { supabase } from './supabase';
import db from '../db';
import { uploadFindPhotos, downloadFindPhotos, deleteFindPhotos } from './storageService';

/**
 * ARDOC SyncService
 *
 * Synchronisiert lokale IndexedDB-Daten mit Supabase.
 * - Demo-Modus: Kein Sync, alles lokal.
 * - Auth-Modus: Bei Login → Pull von Supabase → lokale DB befüllen.
 *               Bei CRUD → gleichzeitig in Supabase schreiben.
 *               Fotos → Supabase Storage (base64 ↔ Storage-Pfade)
 *
 * Offline-Modus:
 * - Alle Schreibvorgänge laufen zuerst lokal (IndexedDB) – funktioniert immer.
 * - Ist gerade kein Netz da (oder schlägt die Übertragung wegen Netzfehler fehl),
 *   wird die Operation in der Tabelle `syncQueue` zwischengespeichert.
 * - Sobald wieder Netz verfügbar ist (Browser-Event "online") oder beim nächsten
 *   Login wird die Warteschlange automatisch abgearbeitet (flushQueue()).
 *
 * Mapping: lokale Dexie camelCase → Supabase snake_case
 */

// ── Mapping Helpers ──────────────────────────────────────────

export function findToSupabase(localFind, userId, uploadedPhotos) {
  return {
    user_id: userId,
    local_id: localFind.id,
    inventory_number: localFind.inventoryNumber || null,
    site_name: localFind.siteName || null,
    context: localFind.context || null,
    context_type: localFind.contextType || null,
    find_type: localFind.findType || null,
    find_category: localFind.findCategory || null,
    material: localFind.material || null,
    epoch: localFind.epoch || null,
    find_date: localFind.findDate || null,
    finder: localFind.finder || null,
    condition: localFind.condition || null,
    status: localFind.status || null,
    length_mm: localFind.lengthMm || null,
    width_mm: localFind.widthMm || null,
    height_mm: localFind.heightMm || null,
    weight_g: localFind.weightG || null,
    latitude: localFind.latitude || null,
    longitude: localFind.longitude || null,
    interpretation: localFind.interpretation || null,
    interp_confidence: localFind.interpConfidence || null,
    interp_alt: localFind.interpAlt || null,
    color: localFind.color || null,
    surface: localFind.surface || null,
    notes: localFind.notes || null,
    group_id: localFind.groupId || null,
    is_public: localFind.isPublic || false,
    elevation_m: localFind.elevation ?? null,
    depth_cm: localFind.depth ?? null,
    gps_accuracy_m: localFind.gpsAccuracy ?? null,
    coord_method: localFind.coordMethod || null,
    coord_crs: localFind.coordCrs || null,
    quantity: localFind.quantity ?? null,
    dating_method: localFind.datingMethod || null,
    dating_certainty: localFind.datingCertainty || null,
    storage_location: localFind.storageLocation || null,
    joins: Array.isArray(localFind.joins) ? localFind.joins : [],
    is_sample: localFind.isSample || false,
    sample_type: localFind.sampleType || null,
    munsell: localFind.munsell || null,
    context_id: localFind.contextId || null,
    custom: localFind.custom || {},
    model_url: localFind.modelUrl || null,
    photos: uploadedPhotos || localFind.photos || [],
    created_at: localFind.createdAt || new Date().toISOString(),
    updated_at: localFind.updatedAt || new Date().toISOString(),
  };
}

export function findFromSupabase(row) {
  return {
    inventoryNumber: row.inventory_number,
    siteName: row.site_name,
    context: row.context,
    contextType: row.context_type || undefined,
    findType: row.find_type,
    findCategory: row.find_category || undefined,
    material: row.material,
    epoch: row.epoch || undefined,
    findDate: row.find_date,
    finder: row.finder,
    condition: row.condition,
    status: row.status,
    lengthMm: row.length_mm ? Number(row.length_mm) : undefined,
    widthMm: row.width_mm ? Number(row.width_mm) : undefined,
    heightMm: row.height_mm ? Number(row.height_mm) : undefined,
    weightG: row.weight_g ? Number(row.weight_g) : undefined,
    latitude: row.latitude ? Number(row.latitude) : undefined,
    longitude: row.longitude ? Number(row.longitude) : undefined,
    interpretation: row.interpretation,
    interpConfidence: row.interp_confidence || undefined,
    interpAlt: row.interp_alt || undefined,
    color: row.color,
    surface: row.surface,
    notes: row.notes,
    groupId: row.group_id || null,
    isPublic: row.is_public || false,
    elevation: row.elevation_m != null ? Number(row.elevation_m) : undefined,
    depth: row.depth_cm != null ? Number(row.depth_cm) : undefined,
    gpsAccuracy: row.gps_accuracy_m != null ? Number(row.gps_accuracy_m) : undefined,
    coordMethod: row.coord_method || undefined,
    coordCrs: row.coord_crs || undefined,
    quantity: row.quantity != null ? Number(row.quantity) : undefined,
    datingMethod: row.dating_method || undefined,
    datingCertainty: row.dating_certainty || undefined,
    storageLocation: row.storage_location || undefined,
    joins: Array.isArray(row.joins) ? row.joins : [],
    isSample: row.is_sample || false,
    sampleType: row.sample_type || undefined,
    munsell: row.munsell || undefined,
    contextId: row.context_id || undefined,
    custom: row.custom || {},
    modelUrl: row.model_url || undefined,
    photos: row.photos || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    _supabaseId: row.id,
    _ownerId: row.user_id,
  };
}

function diaryToSupabase(localEntry, userId) {
  return {
    user_id: userId,
    local_id: localEntry.id,
    date: localEntry.date || null,
    weather: localEntry.weather || null,
    team_members: localEntry.teamMembers || null,
    work_area: localEntry.workArea || null,
    activities: localEntry.activities || null,
    problems: localEntry.problems || null,
    mood: localEntry.mood || null,
    created_at: localEntry.createdAt || new Date().toISOString(),
  };
}

function diaryFromSupabase(row) {
  return {
    date: row.date,
    weather: row.weather,
    teamMembers: row.team_members,
    workArea: row.work_area,
    activities: row.activities,
    problems: row.problems,
    mood: row.mood,
    createdAt: row.created_at,
    _supabaseId: row.id,
  };
}

// ── Sync State ───────────────────────────────────────────────

let _syncEnabled = false;
let _userId = null;
let _offlineInit = false;
let _lastSyncError = null;

/**
 * Meldet einen Cloud-Sync-Fehler, der NICHT nur ein Netzproblem ist
 * (z.B. fehlende Spalte, RLS-Verstoß). Solche Fehler dürfen nicht still
 * in der Konsole verschwinden – die UI zeigt sie an, damit Datenverlust
 * früh auffällt.
 */
function notifySyncError(context, error) {
  const code = error?.code || '';
  const message = error?.message || String(error || 'Unbekannter Fehler');
  _lastSyncError = { context, code, message, at: new Date().toISOString() };
  console.error(`[ARDOC Sync] ${context}:`, code, message);
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent('ardoc-sync-error', { detail: _lastSyncError }));
    } catch { /* ignore */ }
  }
}

export function getSyncError() {
  return _lastSyncError;
}

export function clearSyncError() {
  _lastSyncError = null;
  if (typeof window !== 'undefined') {
    try { window.dispatchEvent(new CustomEvent('ardoc-sync-error', { detail: null })); } catch { /* ignore */ }
  }
}

export function isSyncEnabled() {
  return _syncEnabled;
}

export function getSyncUserId() {
  return _userId;
}

function isOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

// Bricht eine Supabase-Abfrage nach ms Millisekunden ab, damit ein hängender
// oder sehr großer Abruf den Sync (und damit die App) nicht endlos blockiert.
function withTimeout(ms) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  return { signal: ctrl.signal, clear: () => clearTimeout(id) };
}

// Spalten, die die App erwartet. Fehlt eine in der Cloud-Tabelle, gehen die
// entsprechenden Felder beim Sync verloren – darum vorab prüfen und warnen.
const EXPECTED_FIND_COLUMNS = [
  'epoch', 'find_category', 'context_type', 'interp_confidence', 'interp_alt', 'munsell',
  'gps_accuracy_m', 'coord_method', 'coord_crs', 'joins',
  'inventory_number', 'site_name', 'context', 'find_type', 'material', 'find_date', 'status',
];

/**
 * Prüft EINMAL pro Sitzung, ob die finds-Tabelle alle erwarteten Spalten hat.
 * Bei einer fehlenden Spalte (PostgREST-Code 42703) wird eine klare Warnung
 * ausgegeben und – sichtbar – ein Sync-Fehler gemeldet. Verhindert stillen
 * Datenverlust nach einem Schema-Drift (wie beim Epoche-/Gattungs-Problem).
 */
let _schemaChecked = false;
export async function checkSchema() {
  if (_schemaChecked) return true;
  _schemaChecked = true;
  try {
    const { error } = await supabase
      .from('finds')
      .select(EXPECTED_FIND_COLUMNS.join(','))
      .limit(1);
    if (error) {
      if (error.code === '42703' || /column .* does not exist/i.test(error.message || '')) {
        notifySyncError(
          'Datenbank-Schema veraltet: Bitte supabase-epoch-migration.sql ausführen',
          error
        );
        return false;
      }
      // anderer Fehler (z.B. Netz) – nicht als Schemaproblem werten
      console.warn('[ARDOC Sync] Schema-Check unklar:', error.message);
    }
    return true;
  } catch (err) {
    console.warn('[ARDOC Sync] Schema-Check übersprungen:', err?.message || err);
    return true;
  }
}

// ── Realtime: Live-Updates anderer Geräte (Supabase Realtime) ──
// Abonniert Änderungen an den eigenen finds. Bei einer Remote-Änderung wird
// (entprellt) neu gepullt; da der Pull in die IndexedDB schreibt, aktualisiert
// sich die Oberfläche über useLiveQuery automatisch. Nur online wirksam.
let _rtChannel = null;
let _rtTimer = null;

function subscribeRealtime(userId) {
  unsubscribeRealtime();
  try {
    _rtChannel = supabase
      .channel('ardoc-finds-' + userId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'finds', filter: `user_id=eq.${userId}` }, () => {
        if (_rtTimer) clearTimeout(_rtTimer);
        _rtTimer = setTimeout(() => {
          pullFromSupabase()
            .then(() => { try { window.dispatchEvent(new CustomEvent('ardoc-sync-updated')); } catch { /* ignore */ } })
            .catch(() => {});
        }, 1200);
      })
      .subscribe();
  } catch (err) {
    console.warn('[ARDOC Sync] Realtime nicht verfügbar:', err);
  }
}

function unsubscribeRealtime() {
  if (_rtTimer) { clearTimeout(_rtTimer); _rtTimer = null; }
  if (_rtChannel) { try { supabase.removeChannel(_rtChannel); } catch { /* ignore */ } _rtChannel = null; }
}

export async function enableSync(userId) {
  // Doppelten Start vermeiden: wird aus onAuthStateChange UND signIn/signUp
  // aufgerufen. Ist der Sync bereits für diesen Nutzer aktiv, nichts erneut tun.
  if (_syncEnabled && _userId === userId) return;
  _syncEnabled = true;
  _userId = userId;
  console.log('[ARDOC Sync] Enabled for user:', userId);

  // Vor dem ersten Pull: Schema prüfen, damit fehlende Spalten sofort auffallen.
  await checkSchema();

  try {
    await pullFromSupabase();
  } catch (err) {
    console.error('[ARDOC Sync] Initial pull failed:', err);
  }
  // Falls offline erfasste Änderungen warten: jetzt übertragen.
  try {
    await flushQueue();
  } catch (err) {
    console.warn('[ARDOC Sync] Flush after enable failed:', err);
  }
  // Live-Updates anderer Geräte abonnieren (nicht blockierend).
  subscribeRealtime(userId);
}

export function disableSync() {
  _syncEnabled = false;
  _userId = null;
  unsubscribeRealtime();
  console.log('[ARDOC Sync] Disabled');
}

/**
 * Einmalig beim App-Start aufrufen: registriert den "online"-Listener,
 * damit die Warteschlange bei Wiederverbindung automatisch übertragen wird.
 */
export function initOfflineSync() {
  if (_offlineInit || typeof window === 'undefined') return;
  _offlineInit = true;
  window.addEventListener('online', () => {
    console.log('[ARDOC Sync] Wieder online – synchronisiere Warteschlange...');
    flushQueue().catch(() => {});
  });
}

// ── Offline-Warteschlange ───────────────────────────────────

async function enqueue(op, payload) {
  try {
    await db.syncQueue.add({ op, payload, createdAt: new Date().toISOString() });
    console.log('[ARDOC Sync] Zwischengespeichert (offline):', op);
  } catch (err) {
    console.error('[ARDOC Sync] Enqueue fehlgeschlagen:', err);
  }
}

export async function getQueueCount() {
  try {
    return await db.syncQueue.count();
  } catch {
    return 0;
  }
}

/**
 * Führt eine Operation aus – oder legt sie in die Warteschlange,
 * wenn kein Netz da ist bzw. die Übertragung an einem Netzfehler scheitert.
 */
async function runOrQueue(op, payload, fn) {
  if (!_syncEnabled || !_userId) return;

  if (isOffline()) {
    await enqueue(op, payload);
    return;
  }

  try {
    await fn();
  } catch (err) {
    // Netzwerkfehler (supabase/Storage wirft) → für späteren Versuch puffern.
    console.warn('[ARDOC Sync] Übertragung fehlgeschlagen, wird gepuffert:', op, err?.message || err);
    await enqueue(op, payload);
  }
}

/**
 * Arbeitet die Warteschlange ab. Bei einem Netzfehler wird abgebrochen
 * und beim nächsten "online"-Event erneut versucht.
 */
export async function flushQueue() {
  if (!_syncEnabled || !_userId || isOffline()) return;

  const items = await db.syncQueue.orderBy('id').toArray();
  if (items.length === 0) return;

  console.log(`[ARDOC Sync] Arbeite ${items.length} gepufferte Änderung(en) ab...`);

  for (const item of items) {
    try {
      await replay(item);
      await db.syncQueue.delete(item.id);
    } catch (err) {
      console.warn('[ARDOC Sync] Abarbeitung gestoppt (wieder offline?):', err?.message || err);
      break; // später erneut versuchen
    }
  }
}

async function replay(item) {
  const p = item.payload || {};
  switch (item.op) {
    case 'pushFind':    return _doPushFind(p.localFind);
    case 'updateFind':  return _doUpdateFind(p.localFind);
    case 'deleteFind':  return _doDeleteFind(p.localId, p.supabaseId);
    case 'pushDiary':   return _doPushDiary(p.localEntry);
    case 'updateDiary': return _doUpdateDiary(p.localEntry);
    case 'deleteDiary': return _doDeleteDiary(p.localId, p.supabaseId);
    default: return;
  }
}

// ── Pull: Supabase → IndexedDB ──────────────────────────────

async function pullFromSupabase() {
  if (!_syncEnabled || !_userId) return;

  console.log('[ARDOC Sync] Pulling data from Supabase...');

  // Kein user_id-Filter: die RLS liefert eigene Funde UND Funde geteilter Gruppen.
  const findsTo = withTimeout(25000);
  const { data: remoteFinds, error: findsError } = await supabase
    .from('finds')
    .select('*')
    .abortSignal(findsTo.signal);
  findsTo.clear();

  if (findsError) {
    notifySyncError('Funde konnten nicht aus der Cloud geladen werden (evtl. zu große Foto-Daten)', findsError);
  } else if (remoteFinds && remoteFinds.length > 0) {
    await db.finds.clear();

    const localFinds = [];
    for (const row of remoteFinds) {
      const localFind = findFromSupabase(row);
      if (localFind.photos && localFind.photos.length > 0) {
        try {
          localFind.photos = await downloadFindPhotos(localFind.photos);
        } catch (err) {
          console.warn('[ARDOC Sync] Photo download failed for find:', row.inventory_number, err);
        }
      }
      localFinds.push(localFind);
    }

    await db.finds.bulkAdd(localFinds);
    console.log(`[ARDOC Sync] Pulled ${remoteFinds.length} finds (with photos)`);
  }

  const diaryTo = withTimeout(20000);
  const { data: remoteDiary, error: diaryError } = await supabase
    .from('diary_entries')
    .select('*')
    .eq('user_id', _userId)
    .abortSignal(diaryTo.signal);
  diaryTo.clear();

  if (diaryError) {
    console.error('[ARDOC Sync] Pull diary error:', diaryError);
  } else if (remoteDiary && remoteDiary.length > 0) {
    await db.diaryEntries.clear();
    const localEntries = remoteDiary.map(diaryFromSupabase);
    await db.diaryEntries.bulkAdd(localEntries);
    console.log(`[ARDOC Sync] Pulled ${remoteDiary.length} diary entries`);
  }
}

// ── Interne Remote-Operationen (werfen bei Netzfehler) ──────

async function _doPushFind(localFind) {
  let uploadedPhotos = localFind.photos || [];
  if (uploadedPhotos.length > 0) {
    uploadedPhotos = await uploadFindPhotos(_userId, localFind.id, uploadedPhotos);
  }
  const data = findToSupabase(localFind, _userId, uploadedPhotos);
  const { error } = await supabase.from('finds').insert(data);
  if (error) { notifySyncError('Fund konnte nicht in die Cloud gespeichert werden', error); return; }
  console.log('[ARDOC Sync] Find pushed:', localFind.inventoryNumber);
}

async function _doUpdateFind(localFind) {
  let uploadedPhotos = localFind.photos || [];
  if (uploadedPhotos.length > 0) {
    uploadedPhotos = await uploadFindPhotos(_userId, localFind.id, uploadedPhotos);
  }
  const data = findToSupabase(localFind, _userId, uploadedPhotos);
  delete data.user_id;

  if (localFind._supabaseId) {
    const { error } = await supabase.from('finds').update(data).eq('id', localFind._supabaseId);
    if (error) notifySyncError('Fund-Änderung konnte nicht synchronisiert werden', error);
  } else {
    const { error } = await supabase.from('finds').update(data)
      .eq('user_id', _userId).eq('local_id', localFind.id);
    if (error) notifySyncError('Fund-Änderung konnte nicht synchronisiert werden', error);
  }
}

async function _doDeleteFind(localId, supabaseId) {
  deleteFindPhotos(_userId, localId).catch(() => {});
  if (supabaseId) {
    const { error } = await supabase.from('finds').delete().eq('id', supabaseId);
    if (error) notifySyncError('Fund konnte in der Cloud nicht gelöscht werden', error);
  } else {
    const { error } = await supabase.from('finds').delete()
      .eq('user_id', _userId).eq('local_id', localId);
    if (error) notifySyncError('Fund konnte in der Cloud nicht gelöscht werden', error);
  }
}

async function _doPushDiary(localEntry) {
  const data = diaryToSupabase(localEntry, _userId);
  const { error } = await supabase.from('diary_entries').insert(data);
  if (error) { console.error('[ARDOC Sync] Push diary error:', error); return; }
  console.log('[ARDOC Sync] Diary entry pushed:', localEntry.date);
}

async function _doUpdateDiary(localEntry) {
  const data = diaryToSupabase(localEntry, _userId);
  delete data.user_id;

  if (localEntry._supabaseId) {
    const { error } = await supabase.from('diary_entries').update(data).eq('id', localEntry._supabaseId);
    if (error) console.error('[ARDOC Sync] Update diary error:', error);
  } else {
    const { error } = await supabase.from('diary_entries').update(data)
      .eq('user_id', _userId).eq('local_id', localEntry.id);
    if (error) console.error('[ARDOC Sync] Update diary error:', error);
  }
}

async function _doDeleteDiary(localId, supabaseId) {
  if (supabaseId) {
    const { error } = await supabase.from('diary_entries').delete().eq('id', supabaseId);
    if (error) console.error('[ARDOC Sync] Delete diary error:', error);
  } else {
    const { error } = await supabase.from('diary_entries').delete()
      .eq('user_id', _userId).eq('local_id', localId);
    if (error) console.error('[ARDOC Sync] Delete diary error:', error);
  }
}

// ── Öffentliche Push/Update/Delete (online sofort, offline gepuffert) ──

export async function pushFind(localFind) {
  await runOrQueue('pushFind', { localFind }, () => _doPushFind(localFind));
}

export async function updateFind(localFind) {
  await runOrQueue('updateFind', { localFind }, () => _doUpdateFind(localFind));
}

export async function deleteFind(localId, supabaseId) {
  await runOrQueue('deleteFind', { localId, supabaseId }, () => _doDeleteFind(localId, supabaseId));
}

export async function pushDiaryEntry(localEntry) {
  await runOrQueue('pushDiary', { localEntry }, () => _doPushDiary(localEntry));
}

export async function updateDiaryEntry(localEntry) {
  await runOrQueue('updateDiary', { localEntry }, () => _doUpdateDiary(localEntry));
}

export async function deleteDiaryEntry(localId, supabaseId) {
  await runOrQueue('deleteDiary', { localId, supabaseId }, () => _doDeleteDiary(localId, supabaseId));
}

/**
 * Pusht ALLE lokalen Daten zu Supabase (z.B. nach erstem Login/Registrierung).
 */
export async function pushAllToSupabase() {
  if (!_syncEnabled || !_userId) return;

  try {
    const localFinds = await db.finds.toArray();
    const localDiary = await db.diaryEntries.toArray();

    for (const find of localFinds) {
      let uploadedPhotos = find.photos || [];
      if (uploadedPhotos.length > 0) {
        try {
          uploadedPhotos = await uploadFindPhotos(_userId, find.id, uploadedPhotos);
        } catch (err) {
          console.warn('[ARDOC Sync] Photo upload failed for find:', find.inventoryNumber);
        }
      }
      const data = findToSupabase(find, _userId, uploadedPhotos);
      const { error } = await supabase.from('finds').insert(data);
      if (error) notifySyncError('Fund konnte nicht in die Cloud gespeichert werden', error);
    }

    if (localFinds.length > 0) {
      console.log(`[ARDOC Sync] Bulk pushed ${localFinds.length} finds with photos`);
    }

    if (localDiary.length > 0) {
      const data = localDiary.map((d) => diaryToSupabase(d, _userId));
      const { error } = await supabase.from('diary_entries').insert(data);
      if (error) console.error('[ARDOC Sync] Bulk push diary error:', error);
      else console.log(`[ARDOC Sync] Bulk pushed ${localDiary.length} diary entries`);
    }
  } catch (err) {
    console.error('[ARDOC Sync] Bulk push failed:', err);
  }
}
