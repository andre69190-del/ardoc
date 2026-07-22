/**
 * ARDOC – Offline-Karten
 * Lädt die Kartenkacheln (OpenStreetMap) für einen Bereich vorab herunter und legt
 * sie im Cache "ardoc-tiles" ab. Der Service Worker bedient die Karte daraus, sobald
 * kein Netz verfügbar ist. Wichtig: ohne {s}-Subdomain, damit Download- und
 * Anzeige-URLs identisch sind (gleicher Cache-Schlüssel).
 */

import { ti } from '../i18n/i18n';

const TILE_CACHE = 'ardoc-tiles';
const TILE_URL = (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
const MAX_TILES = 400; // Sicherheitsgrenze gegen riesige Downloads

function lon2tile(lon, z) {
  return Math.floor(((lon + 180) / 360) * Math.pow(2, z));
}
function lat2tile(lat, z) {
  const r = (lat * Math.PI) / 180;
  return Math.floor(
    ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * Math.pow(2, z)
  );
}

/** Zählt, wie viele Kacheln für die Bounds/Zoomstufen anfielen. */
export function countTiles(bounds, zFrom, zTo) {
  let n = 0;
  for (let z = zFrom; z <= zTo; z++) {
    const xMin = lon2tile(bounds.west, z), xMax = lon2tile(bounds.east, z);
    const yMin = lat2tile(bounds.north, z), yMax = lat2tile(bounds.south, z);
    n += (Math.abs(xMax - xMin) + 1) * (Math.abs(yMax - yMin) + 1);
  }
  return n;
}

/**
 * Lädt alle Kacheln für die Bounds (zFrom..zTo) und legt sie im Cache ab.
 * onProgress(done, total) wird laufend aufgerufen. Gibt die Anzahl zurück.
 */
export async function downloadTilesForBounds(bounds, zFrom, zTo, onProgress) {
  if (typeof caches === 'undefined') throw new Error(ti('map.err.noCache'));

  const list = [];
  for (let z = zFrom; z <= zTo; z++) {
    const xMin = Math.min(lon2tile(bounds.west, z), lon2tile(bounds.east, z));
    const xMax = Math.max(lon2tile(bounds.west, z), lon2tile(bounds.east, z));
    const yMin = Math.min(lat2tile(bounds.north, z), lat2tile(bounds.south, z));
    const yMax = Math.max(lat2tile(bounds.north, z), lat2tile(bounds.south, z));
    for (let x = xMin; x <= xMax; x++)
      for (let y = yMin; y <= yMax; y++) list.push([z, x, y]);
  }

  if (list.length > MAX_TILES) {
    throw new Error(`Bereich zu groß (${list.length} Kacheln). Bitte näher heranzoomen.`);
  }

  const cache = await caches.open(TILE_CACHE);
  let done = 0;
  for (const [z, x, y] of list) {
    const url = TILE_URL(z, x, y);
    try {
      const resp = await fetch(url, { mode: 'no-cors' });
      await cache.put(url, resp);
    } catch { /* einzelne Kachel überspringen */ }
    done++;
    onProgress?.(done, list.length);
  }
  return list.length;
}

/** Anzahl gespeicherter Offline-Kacheln. */
export async function offlineTileCount() {
  if (typeof caches === 'undefined') return 0;
  try {
    const cache = await caches.open(TILE_CACHE);
    return (await cache.keys()).length;
  } catch { return 0; }
}

/** Löscht alle gespeicherten Offline-Kacheln. */
export async function clearOfflineTiles() {
  if (typeof caches === 'undefined') return;
  await caches.delete(TILE_CACHE);
}
