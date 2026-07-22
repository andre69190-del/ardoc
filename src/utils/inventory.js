import db from '../db';

const LS_CODE = 'ardoc-inv-code';

/**
 * Optionales Geräte-/Personen-Kürzel für Inventarnummern (z.B. Initialen).
 * Verhindert Doppelvergabe, wenn mehrere Geräte offline erfassen: jede(s)
 * Gerät/Person zählt im eigenen Namensraum. Nur Buchstaben/Ziffern, max. 6.
 */
export function getInventoryCode() {
  try {
    return (localStorage.getItem(LS_CODE) || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  } catch {
    return '';
  }
}

export function setInventoryCode(code) {
  try {
    const clean = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    localStorage.setItem(LS_CODE, clean);
    return clean;
  } catch {
    return '';
  }
}

/**
 * Generiert die nächste freie Inventarnummer.
 * Format: ARDOC-YYYY-NNNN  oder mit Kürzel: ARDOC-YYYY-CODE-NNNN.
 *
 * Logik:
 * 1. Alle Inventarnummern des aktuellen Jahres (im passenden Namensraum) abfragen
 * 2. Höchste laufende Nummer finden
 * 3. +1 zurückgeben, zero-padded auf 4 Stellen
 */
export async function generateInventoryNumber() {
  const year = new Date().getFullYear();
  const code = getInventoryCode();
  const prefix = code ? `ARDOC-${year}-${code}-` : `ARDOC-${year}-`;

  // Alle Funde mit Inventarnummer dieses Jahres
  const finds = await db.finds
    .where('inventoryNumber')
    .startsWith(prefix)
    .toArray();

  let maxNum = 0;

  for (const find of finds) {
    const suffix = find.inventoryNumber.replace(prefix, '');
    const num = parseInt(suffix, 10);
    if (!isNaN(num) && num > maxNum) {
      maxNum = num;
    }
  }

  const nextNum = maxNum + 1;
  const padded = String(nextNum).padStart(4, '0');

  return `${prefix}${padded}`;
}

/**
 * Prüft ob eine Inventarnummer bereits existiert.
 */
export async function inventoryNumberExists(invNumber) {
  const count = await db.finds
    .where('inventoryNumber')
    .equals(invNumber)
    .count();
  return count > 0;
}
