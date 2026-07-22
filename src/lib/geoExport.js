import db from '../db';

/**
 * ARDOC – GeoJSON-Export (V2) für GIS (QGIS/ArcGIS).
 * Erzeugt eine FeatureCollection aus allen Funden mit Koordinaten.
 */
export function buildFindsGeoJson(finds) {
  const features = finds
    .filter((f) => f.latitude != null && f.longitude != null)
    .map((f) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [Number(f.longitude), Number(f.latitude)] },
      properties: {
        inventoryNumber: f.inventoryNumber || null,
        findType: f.findType || null,
        material: f.material || null,
        epoch: f.epoch || null,
        siteName: f.siteName || null,
        context: f.context || null,
        elevation_m: f.elevation ?? null,
        depth_cm: f.depth ?? null,
        status: f.status || null,
        storageLocation: f.storageLocation || null,
      },
    }));
  return {
    type: 'FeatureCollection',
    name: 'ARDOC-Funde',
    crs: { type: 'name', properties: { name: 'urn:ogc:def:crs:OGC:1.3:CRS84' } },
    features,
  };
}

function download(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/geo+json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function downloadFindsGeoJson() {
  const finds = await db.finds.toArray();
  download(buildFindsGeoJson(finds), `ardoc-funde-${new Date().toISOString().slice(0, 10)}.geojson`);
}
