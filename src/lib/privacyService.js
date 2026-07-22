import { supabase } from './supabase';
import db from '../db';

/**
 * ARDOC – DSGVO-Funktionen
 * - exportMyData(): lädt alle eigenen lokalen Daten als JSON herunter
 *   (Recht auf Datenübertragbarkeit, Art. 20 DSGVO) – funktioniert auch offline.
 * - deleteMyAccount(): löscht Konto + alle Cloud-Daten (Art. 17 DSGVO).
 */

export async function exportMyData() {
  const finds = await db.finds.toArray();
  const diaryEntries = await db.diaryEntries.toArray();
  // Fotos sind als base64 in finds[].photos enthalten → vollständiges Backup.
  const photoCount = finds.reduce((n, f) => n + (Array.isArray(f.photos) ? f.photos.length : 0), 0);
  const payload = {
    export: 'ARDOC – Persönlicher Datenexport',
    schema: 'ardoc-export/1.1',
    exportedAt: new Date().toISOString(),
    counts: { finds: finds.length, diaryEntries: diaryEntries.length, photos: photoCount },
    finds,
    diaryEntries,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ardoc-meine-daten-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Stellt Daten aus einer zuvor exportierten JSON-Datei wieder her (Backup/Restore).
 * Die Datensätze werden mit neuen lokalen IDs hinzugefügt (keine Überschreibung).
 * Gibt die Anzahl importierter Funde/Tagebucheinträge zurück.
 */
export async function importData(file) {
  const text = await file.text();
  const data = JSON.parse(text);
  const finds = Array.isArray(data.finds) ? data.finds : [];
  const diary = Array.isArray(data.diaryEntries) ? data.diaryEntries : [];
  for (const f of finds) {
    const { id, _supabaseId, _ownerId, ...rest } = f;
    await db.finds.add(rest);
  }
  for (const d of diary) {
    const { id, _supabaseId, ...rest } = d;
    await db.diaryEntries.add(rest);
  }
  return { finds: finds.length, diary: diary.length };
}

export async function deleteMyAccount() {
  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw error;
  // Lokale Kopie ebenfalls leeren und abmelden.
  try {
    await db.finds.clear();
    await db.diaryEntries.clear();
    if (db.syncQueue) await db.syncQueue.clear();
  } catch {}
  await supabase.auth.signOut().catch(() => {});
}
