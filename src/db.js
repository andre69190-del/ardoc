import Dexie from 'dexie';

/**
 * ARDOC – IndexedDB via Dexie.js
 *
 * Tables:
 *   finds        – Archaeological find records
 *   diaryEntries – Daily excavation diary
 */
const db = new Dexie('ardoc-db');

db.version(1).stores({
  finds: '++id, inventoryNumber, siteName, findType, material, findDate, finder, status, createdAt',
  diaryEntries: '++id, date, createdAt',
});

// v2: Offline-Sync-Warteschlange. Hält Änderungen fest, die offline gemacht
// wurden, und überträgt sie automatisch, sobald wieder Netz verfügbar ist.
db.version(2).stores({
  finds: '++id, inventoryNumber, siteName, findType, material, findDate, finder, status, createdAt',
  diaryEntries: '++id, date, createdAt',
  syncQueue: '++id, op, createdAt',
});

// v3: Stratigraphie – Befunde (contexts) und ihre "liegt über/unter"-Beziehungen.
// id ist eine vom Client erzeugte UUID (gleich in IndexedDB und Supabase).
db.version(3).stores({
  finds: '++id, inventoryNumber, siteName, findType, material, findDate, finder, status, createdAt',
  diaryEntries: '++id, date, createdAt',
  syncQueue: '++id, op, createdAt',
  contexts: 'id, number, type, groupId, createdAt',
  contextRelations: 'id, upperId, lowerId',
});

// v4: Survey / Feldbegehung (Prospektion). Begehungseinheiten mit Oberflächen-
// funden – lokal-first, optional Cloud-Sync. id ist eine client-erzeugte UUID.
db.version(4).stores({
  finds: '++id, inventoryNumber, siteName, findType, material, findDate, finder, status, createdAt',
  diaryEntries: '++id, date, createdAt',
  syncQueue: '++id, op, createdAt',
  contexts: 'id, number, type, groupId, createdAt',
  contextRelations: 'id, upperId, lowerId',
  surveyUnits: 'id, number, date, createdAt',
});

export default db;
