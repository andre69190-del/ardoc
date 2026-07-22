/**
 * ARDOC – Koordinaten-Umrechnung projizierte Systeme → WGS84.
 *
 * Tachymeter/Totalstationen liefern meist Rechts-/Hochwerte (UTM, Gauß-Krüger
 * oder lokal), nicht WGS84-Lat/Lng. Damit solche Punkte auf der Karte (WGS84)
 * erscheinen, rechnen wir sie hier mit proj4 um. proj4 wird erst bei Bedarf
 * geladen (dynamischer Import), damit der Start schlank bleibt.
 */

let _p4 = null;
async function getProj4() {
  if (_p4) return _p4;
  const mod = await import('proj4');
  const proj4 = mod.default || mod;
  // Gebräuchliche Systeme in DE definieren (EPSG-Codes)
  proj4.defs('EPSG:25832', '+proj=utm +zone=32 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs');
  proj4.defs('EPSG:25833', '+proj=utm +zone=33 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs');
  // Gauß-Krüger (DHDN / Bessel) – Zone 3 (Bezugsmeridian 9°) und Zone 4 (12°)
  proj4.defs('EPSG:31467', '+proj=tmerc +lat_0=0 +lon_0=9 +k=1 +x_0=3500000 +y_0=0 +ellps=bessel +towgs84=598.1,73.7,418.2,0.202,0.045,-2.455,6.7 +units=m +no_defs');
  proj4.defs('EPSG:31468', '+proj=tmerc +lat_0=0 +lon_0=12 +k=1 +x_0=4500000 +y_0=0 +ellps=bessel +towgs84=598.1,73.7,418.2,0.202,0.045,-2.455,6.7 +units=m +no_defs');
  _p4 = proj4;
  return proj4;
}

// Projizierte (umrechenbare) Systeme. „EPSG:4326" (WGS84) und „local" werden
// NICHT umgerechnet (4326 ist schon WGS84, „local" hat keinen Bezug).
export const PROJECTED_CRS = ['EPSG:25832', 'EPSG:25833', 'EPSG:31467', 'EPSG:31468'];

export function isProjected(crs) {
  return PROJECTED_CRS.includes(crs);
}

/**
 * Rechtswert/Hochwert (easting/northing) → { lat, lng } (WGS84).
 * Gibt null zurück, wenn das CRS nicht umrechenbar ist oder Werte fehlen.
 */
export async function toWgs84(easting, northing, crs) {
  if (!isProjected(crs)) return null;
  const e = Number(String(easting).replace(',', '.'));
  const n = Number(String(northing).replace(',', '.'));
  if (!Number.isFinite(e) || !Number.isFinite(n)) return null;
  try {
    const proj4 = await getProj4();
    const [lng, lat] = proj4(crs, 'EPSG:4326', [e, n]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 };
  } catch {
    return null;
  }
}
