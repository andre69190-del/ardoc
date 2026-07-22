import JSZip from 'jszip';
import db from '../db';

/**
 * ARDOC – Shapefile-Export (Punkt-Geometrie) für GIS (QGIS/QField/ArcGIS).
 *
 * Erzeugt ein ZIP mit .shp/.shx/.dbf/.prj direkt im Browser – ohne externe
 * Bibliothek. Nur Funde MIT Koordinaten (WGS84). Attribute als Text-Felder
 * (dBASE III). Das Shapefile gilt als archivsicheres Vektor-Austauschformat.
 */

const WGS84_PRJ =
  'GEOGCS["GCS_WGS_1984",DATUM["D_WGS_1984",SPHEROID["WGS_1984",6378137.0,298.257223563]],' +
  'PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]]';

// Attribut-Felder (dBASE: Name max. 10 Zeichen, Typ Character).
const FIELDS = [
  { name: 'INVNR', len: 30, get: (f) => f.inventoryNumber },
  { name: 'TYPE', len: 40, get: (f) => f.findType },
  { name: 'MATERIAL', len: 40, get: (f) => f.material },
  { name: 'EPOCH', len: 40, get: (f) => f.epoch },
  { name: 'SITE', len: 50, get: (f) => f.siteName },
  { name: 'FINDDATE', len: 12, get: (f) => f.findDate },
];

function latin1Bytes(str, len) {
  const out = new Uint8Array(len).fill(0x20); // mit Leerzeichen füllen
  const s = (str == null ? '' : String(str));
  for (let i = 0; i < len && i < s.length; i++) {
    const c = s.charCodeAt(i);
    out[i] = c > 255 ? 0x3f /* ? */ : c;
  }
  return out;
}

// ── .shp / .shx ───────────────────────────────────────────────
function writeHeader(view, fileLengthWords, xmin, ymin, xmax, ymax) {
  view.setInt32(0, 9994, false);        // file code
  view.setInt32(24, fileLengthWords, false);
  view.setInt32(28, 1000, true);        // version
  view.setInt32(32, 1, true);           // shape type 1 = Point
  view.setFloat64(36, xmin, true);
  view.setFloat64(44, ymin, true);
  view.setFloat64(52, xmax, true);
  view.setFloat64(60, ymax, true);
  // Z/M = 0 (offsets 68..92 bleiben 0)
}

function buildShpShx(points) {
  const n = points.length;
  const shpLen = 100 + n * 28;          // 8 Byte Record-Header + 20 Byte Punkt
  const shxLen = 100 + n * 8;
  const shp = new ArrayBuffer(shpLen);
  const shx = new ArrayBuffer(shxLen);
  const shpV = new DataView(shp);
  const shxV = new DataView(shx);

  let xmin = Infinity, ymin = Infinity, xmax = -Infinity, ymax = -Infinity;
  for (const p of points) {
    if (p.x < xmin) xmin = p.x; if (p.x > xmax) xmax = p.x;
    if (p.y < ymin) ymin = p.y; if (p.y > ymax) ymax = p.y;
  }
  if (!isFinite(xmin)) { xmin = ymin = xmax = ymax = 0; }

  writeHeader(shpV, shpLen / 2, xmin, ymin, xmax, ymax);
  writeHeader(shxV, shxLen / 2, xmin, ymin, xmax, ymax);

  let off = 100;
  for (let i = 0; i < n; i++) {
    const p = points[i];
    // SHP-Record-Header
    shpV.setInt32(off, i + 1, false);   // record number (1-based)
    shpV.setInt32(off + 4, 10, false);  // content length in 16-bit words (20 Byte)
    // SHP-Record-Content
    shpV.setInt32(off + 8, 1, true);    // shape type Point
    shpV.setFloat64(off + 12, p.x, true);
    shpV.setFloat64(off + 20, p.y, true);
    // SHX-Record
    shxV.setInt32(100 + i * 8, off / 2, false);   // offset in words
    shxV.setInt32(100 + i * 8 + 4, 10, false);    // content length
    off += 28;
  }
  return { shp: new Uint8Array(shp), shx: new Uint8Array(shx) };
}

// ── .dbf (dBASE III) ──────────────────────────────────────────
function buildDbf(finds) {
  const recLen = 1 + FIELDS.reduce((a, f) => a + f.len, 0);
  const headerLen = 32 + 32 * FIELDS.length + 1;
  const total = headerLen + finds.length * recLen + 1; // + EOF
  const buf = new Uint8Array(total);
  const view = new DataView(buf.buffer);
  const now = new Date();

  buf[0] = 0x03;                                   // dBASE III
  buf[1] = now.getFullYear() - 1900;
  buf[2] = now.getMonth() + 1;
  buf[3] = now.getDate();
  view.setInt32(4, finds.length, true);            // # records
  view.setInt16(8, headerLen, true);
  view.setInt16(10, recLen, true);

  let pos = 32;
  for (const f of FIELDS) {
    const nameBytes = latin1Bytes(f.name, 11);
    nameBytes[Math.min(f.name.length, 10)] = 0x00; // Null-terminiert
    buf.set(nameBytes.subarray(0, 11), pos);
    buf[pos + 11] = 0x43;                           // 'C' Character
    buf[pos + 16] = f.len;                          // Feldlänge
    buf[pos + 17] = 0;                              // Dezimalstellen
    pos += 32;
  }
  buf[pos] = 0x0D;                                  // Header-Terminator
  pos += 1;

  for (const find of finds) {
    buf[pos] = 0x20;                                // nicht gelöscht
    pos += 1;
    for (const f of FIELDS) {
      buf.set(latin1Bytes(f.get(find), f.len), pos);
      pos += f.len;
    }
  }
  buf[pos] = 0x1A;                                  // EOF
  return buf;
}

/** Baut das Shapefile-ZIP (Blob) aus den Funden. Gibt { blob, exported, skipped }. */
export async function buildShapefileZip(finds) {
  const withCoords = (finds || []).filter((f) => f.latitude != null && f.longitude != null);
  const points = withCoords.map((f) => ({ x: Number(f.longitude), y: Number(f.latitude) }));
  const { shp, shx } = buildShpShx(points);
  const dbf = buildDbf(withCoords);

  const zip = new JSZip();
  zip.file('ardoc_funde.shp', shp);
  zip.file('ardoc_funde.shx', shx);
  zip.file('ardoc_funde.dbf', dbf);
  zip.file('ardoc_funde.prj', WGS84_PRJ);
  zip.file('ardoc_funde.cpg', 'ISO-8859-1'); // Zeichensatz-Hinweis für GIS

  const blob = await zip.generateAsync({ type: 'blob' });
  return { blob, exported: withCoords.length, skipped: (finds || []).length - withCoords.length };
}

/** Lädt das Shapefile-ZIP herunter. */
export async function downloadShapefile() {
  const finds = await db.finds.toArray();
  const { blob, exported, skipped } = await buildShapefileZip(finds);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ardoc-funde-shp-${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return { exported, skipped };
}
