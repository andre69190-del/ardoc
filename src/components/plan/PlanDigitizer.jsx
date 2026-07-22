import { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, ImageOverlay, Polygon, Polyline, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { motion } from 'framer-motion';
import { Map as MapIcon, Upload, Pencil, Check, X, Trash2, Download } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';
import { useToast } from '../../context/ToastContext';

/**
 * PlanDigitizer – georeferenziertes/bild-bezogenes Digitalisieren von Plänen.
 *
 * Ein Grabungsplan oder Orthofoto wird als Bild-Layer gezeigt (CRS.Simple =
 * Bild-Ebene). Per Klick zeichnet man Befund-Polygone ein, ordnet ihnen eine
 * Befundnummer zu und speichert sie als GeoJSON-ähnliche Features (lokal).
 * Export als GeoJSON. Hinweis: Koordinaten sind in Bild-Pixeln; für echte
 * Georeferenzierung können die Bildecken später mit Realkoordinaten versehen
 * werden (Bounds-Feld) – v1 arbeitet in Bildkoordinaten.
 */
const LS_IMG = 'ardoc-plan-image';
const LS_FEAT = 'ardoc-plan-features';

function loadFeatures() {
  try { const r = localStorage.getItem(LS_FEAT); const a = r ? JSON.parse(r) : []; return Array.isArray(a) ? a : []; }
  catch { return []; }
}

// Fängt Klicks ab und meldet Bild-Koordinaten (lat=y, lng=x)
function ClickCatcher({ active, onPoint }) {
  useMapEvents({
    click(e) { if (active) onPoint([e.latlng.lat, e.latlng.lng]); },
  });
  return null;
}

export default function PlanDigitizer() {
  const { t } = useI18n();
  const { success } = useToast();
  const [imgUrl, setImgUrl] = useState(() => { try { return localStorage.getItem(LS_IMG) || ''; } catch { return ''; } });
  const [imgSize, setImgSize] = useState(null); // {w,h}
  const [features, setFeatures] = useState(loadFeatures);
  const [drawing, setDrawing] = useState(false);
  const [points, setPoints] = useState([]);
  const [label, setLabel] = useState('');
  const fileRef = useRef(null);

  // Bildgröße ermitteln, sobald eine Bildquelle vorliegt
  useEffect(() => {
    if (!imgUrl) { setImgSize(null); return; }
    const im = new Image();
    im.onload = () => setImgSize({ w: im.naturalWidth, h: im.naturalHeight });
    im.src = imgUrl;
  }, [imgUrl]);

  const persistFeatures = useCallback((next) => {
    setFeatures(next);
    try { localStorage.setItem(LS_FEAT, JSON.stringify(next)); } catch { /* ignore */ }
  }, []);

  const onUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      try { localStorage.setItem(LS_IMG, url); } catch { /* zu groß? dann nur Sitzung */ }
      setImgUrl(url);
    };
    reader.readAsDataURL(file);
  };

  const addPoint = useCallback((p) => setPoints((pts) => [...pts, p]), []);

  const finishPolygon = () => {
    if (points.length < 3) return;
    const feat = { id: Date.now(), label: label.trim() || `Befund ${features.length + 1}`, latlngs: points };
    persistFeatures([...features, feat]);
    setPoints([]); setLabel(''); setDrawing(false);
    success(t('plan.saved'));
  };

  const cancelPolygon = () => { setPoints([]); setDrawing(false); };
  const removeFeature = (id) => persistFeatures(features.filter((f) => f.id !== id));

  // GeoJSON-Export (Bild-Koordinaten: x=lng, y=lat)
  const exportGeoJson = () => {
    const gj = {
      type: 'FeatureCollection',
      crs: { type: 'name', properties: { name: 'image-pixels' } },
      features: features.map((f) => ({
        type: 'Feature',
        properties: { label: f.label },
        geometry: { type: 'Polygon', coordinates: [[...f.latlngs.map(([y, x]) => [x, y]), [f.latlngs[0][1], f.latlngs[0][0]]]] },
      })),
    };
    const blob = new Blob([JSON.stringify(gj, null, 2)], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `ardoc-plan-${new Date().toISOString().slice(0, 10)}.geojson`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  const bounds = imgSize ? [[0, 0], [imgSize.h, imgSize.w]] : null;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <MapIcon size={20} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">{t('plan.title')}</h1>
          <p className="text-sm text-stein">{t('plan.sub')}</p>
        </div>
      </div>

      {/* Werkzeugleiste */}
      <div className="flex flex-wrap gap-2 my-4">
        <button onClick={() => fileRef.current?.click()} className="btn-secondary flex items-center gap-2 text-sm">
          <Upload size={15} /> {t('plan.upload')}
        </button>
        <input ref={fileRef} type="file" accept="image/*" onChange={onUpload} className="hidden" />
        {imgUrl && !drawing && (
          <button onClick={() => setDrawing(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Pencil size={15} /> {t('plan.draw')}
          </button>
        )}
        {drawing && (
          <>
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t('plan.labelPh')} className="input text-sm py-1.5 w-44" />
            <button onClick={finishPolygon} disabled={points.length < 3} className="btn-primary flex items-center gap-2 text-sm disabled:opacity-50">
              <Check size={15} /> {t('plan.finish')} ({points.length})
            </button>
            <button onClick={cancelPolygon} className="btn-secondary flex items-center gap-2 text-sm">
              <X size={15} /> {t('plan.cancel')}
            </button>
          </>
        )}
        {features.length > 0 && (
          <button onClick={exportGeoJson} className="btn-secondary flex items-center gap-2 text-sm ml-auto">
            <Download size={15} /> {t('plan.export')}
          </button>
        )}
      </div>

      {drawing && <p className="text-xs text-stein/60 mb-2">{t('plan.hint')}</p>}

      {/* Karte / Bild */}
      {!imgUrl ? (
        <div className="card p-10 text-center text-stein/50">
          <MapIcon size={32} className="mx-auto mb-2 text-stein/30" />
          {t('plan.empty')}
        </div>
      ) : bounds ? (
        <div className="rounded-2xl overflow-hidden border border-sand-100" style={{ height: '60vh' }}>
          <MapContainer crs={L.CRS.Simple} bounds={bounds} maxBounds={bounds} className="w-full h-full" style={{ background: '#1c1816' }}>
            <ImageOverlay url={imgUrl} bounds={bounds} />
            <ClickCatcher active={drawing} onPoint={addPoint} />
            {features.map((f) => (
              <Polygon key={f.id} positions={f.latlngs} pathOptions={{ color: '#C75B39', weight: 2, fillOpacity: 0.25 }} />
            ))}
            {points.length > 0 && (
              <Polyline positions={points} pathOptions={{ color: '#C8922B', weight: 2, dashArray: '6 4' }} />
            )}
          </MapContainer>
        </div>
      ) : null}

      {/* Liste der Features */}
      {features.length > 0 && (
        <div className="mt-4">
          <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider mb-2">{t('plan.features')} ({features.length})</h3>
          <div className="space-y-1.5">
            {features.map((f) => (
              <div key={f.id} className="flex items-center justify-between card px-3 py-2">
                <span className="text-sm text-waldboden">{f.label} <span className="text-xs text-stein/50">· {f.latlngs.length} {t('plan.points')}</span></span>
                <button onClick={() => removeFeature(f.id)} className="text-stein/50 hover:text-error transition-colors" title={t('plan.removeFeature')}>
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
