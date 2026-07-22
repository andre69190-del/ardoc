import { useMemo, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPinOff, Wifi, WifiOff, Download, Check, Loader2 } from 'lucide-react';
import FundTypeIcon from '../shared/FundTypeIcon';
import StatusBadge from '../shared/StatusBadge';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { downloadTilesForBounds } from '../../lib/offlineMaps';
import { useI18n } from '../../i18n/i18n';

// ── Marker-Farben je Fundtyp ───────────────────
const MARKER_COLORS = {
  Keramik:     '#C75B39',
  Metall:      '#8B8680',
  Knochen:     '#E8D5B7',
  Stein:       '#5B5750',
  Glas:        '#5B7B8C',
  Baumaterial: '#6B4F3A',
  Organisch:   '#4A9D5B',
  Sonstiges:   '#8B8680',
};

/**
 * Erstellt ein farbiges SVG-Marker-Icon für Leaflet.
 */
function createMarkerIcon(findType) {
  const color = MARKER_COLORS[findType] || '#8B8680';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="38" viewBox="0 0 28 38">
      <path d="M14 0C6.27 0 0 6.27 0 14c0 10.5 14 24 14 24s14-13.5 14-24C28 6.27 21.73 0 14 0z" fill="${color}"/>
      <circle cx="14" cy="13" r="6" fill="white" opacity="0.9"/>
      <circle cx="14" cy="13" r="3" fill="${color}"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: 'ardoc-marker',
    iconSize: [28, 38],
    iconAnchor: [14, 38],
    popupAnchor: [0, -34],
  });
}

// Cache icons
const markerIcons = {};
function getMarkerIcon(findType) {
  if (!markerIcons[findType]) {
    markerIcons[findType] = createMarkerIcon(findType);
  }
  return markerIcons[findType];
}

/**
 * Auto-fit map bounds to markers.
 */
function FitBounds({ finds }) {
  const map = useMap();

  useEffect(() => {
    if (finds.length === 0) return;

    if (finds.length === 1) {
      map.setView([finds[0].latitude, finds[0].longitude], 15);
    } else {
      const bounds = L.latLngBounds(
        finds.map((f) => [f.latitude, f.longitude])
      );
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    }
  }, [finds, map]);

  return null;
}

/**
 * FindMap – Zeigt alle Funde mit GPS-Koordinaten auf einer OpenStreetMap-Karte.
 *
 * @param {Array}   finds       – Array von Fund-Objekten
 * @param {string}  className   – CSS-Klassen für den Container
 * @param {boolean} interactive – Interaktive Karte (Zoom, Pan) oder statisch
 */
export default function FindMap({
  finds = [],
  className = '',
  interactive = true,
}) {
  const navigate = useNavigate();
  const { t, tv } = useI18n();

  // Nur Funde mit Koordinaten
  const geoFinds = useMemo(
    () => finds.filter((f) => f.latitude != null && f.longitude != null),
    [finds]
  );

  const online = useOnlineStatus();
  const [map, setMap] = useState(null);
  const [dl, setDl] = useState('idle'); // idle | busy | done | error
  const [pct, setPct] = useState(0);
  const [dlMsg, setDlMsg] = useState('');

  const saveOffline = async () => {
    if (!map) return;
    setDl('busy'); setPct(0); setDlMsg('');
    try {
      const b = map.getBounds();
      const z = map.getZoom();
      const bounds = { north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest() };
      await downloadTilesForBounds(bounds, z, Math.min(z + 2, 19), (d, t) => setPct(Math.round((d / t) * 100)));
      setDl('done');
    } catch (err) {
      setDl('error'); setDlMsg(err.message || t('map.dlFail'));
    }
  };

  // Container-Größe nachziehen: Wird die Karte gemountet, bevor ihr Container
  // seine endgültige Größe hat (Lazy-Layout, Animation, Tab-Wechsel), lädt
  // Leaflet nur einen Teilbereich und der Rest bleibt grau. invalidateSize()
  // lässt Leaflet die Größe neu lesen und alle Kacheln nachladen.
  useEffect(() => {
    if (!map) return;
    const fix = () => map.invalidateSize();
    const timers = [60, 300, 800].map((ms) => setTimeout(fix, ms));
    window.addEventListener('resize', fix);
    let ro;
    try {
      ro = new ResizeObserver(fix);
      const el = map.getContainer?.();
      if (el) ro.observe(el);
    } catch { /* ResizeObserver evtl. nicht verfügbar */ }
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('resize', fix);
      ro?.disconnect();
    };
  }, [map]);

  // Kein Fund mit Koordinaten
  if (geoFinds.length === 0) {
    return (
      <div className={`flex flex-col items-center justify-center bg-sand-light rounded-2xl ${className}`}>
        <MapPinOff size={32} className="text-stein/30 mb-2" />
        <p className="text-sm text-stein/50">{t('map.noGps')}</p>
        <p className="text-xs text-stein/30 mt-1">{t('map.noGpsSub')}</p>
      </div>
    );
  }

  // Initiales Zentrum
  const center = [geoFinds[0].latitude, geoFinds[0].longitude];

  return (
    <div className={`relative isolate z-0 rounded-2xl overflow-hidden ${className}`}>
      <MapContainer
        ref={setMap}
        center={center}
        zoom={13}
        scrollWheelZoom={interactive}
        dragging={interactive}
        zoomControl={interactive}
        doubleClickZoom={interactive}
        touchZoom={interactive}
        className="w-full h-full"
        style={{ minHeight: '200px' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds finds={geoFinds} />

        {geoFinds.map((find) => (
          <Marker
            key={find.id}
            position={[find.latitude, find.longitude]}
            icon={getMarkerIcon(find.findType)}
          >
            <Popup>
              <div className="min-w-[180px] p-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[10px] font-mono text-gray-400">{find.inventoryNumber}</span>
                  <StatusBadge status={find.status} />
                </div>
                <p className="text-sm font-semibold text-gray-800 mb-0.5">
                  {[find.findType, find.material].filter(Boolean).map(tv).join(' – ')}
                </p>
                <p className="text-xs text-gray-500 mb-2">
                  {find.siteName}{find.context ? ` · ${find.context}` : ''}
                </p>
                <button
                  onClick={() => navigate(`/funde/${find.id}`)}
                  className="text-xs font-medium text-blue-600 hover:text-blue-800"
                >
                  {t('map.details')} →
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Online/Offline-Status */}
      <div className="absolute bottom-2 left-2 bg-white/85 backdrop-blur-sm rounded-lg px-2 py-1 text-[10px] flex items-center gap-1 pointer-events-none z-[500]">
        {online ? <Wifi size={10} className="text-success" /> : <WifiOff size={10} className="text-bernstein" />}
        <span className="text-stein/60">{online ? t('map.online') : t('map.offlineStored')}</span>
      </div>

      {/* Bereich offline speichern */}
      {interactive && (
        <button
          onClick={saveOffline}
          disabled={dl === 'busy'}
          className="absolute top-2 right-2 z-[500] bg-white/90 backdrop-blur-sm rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-waldboden shadow hover:bg-white flex items-center gap-1.5 disabled:opacity-70"
          title={t('map.offlineSaveTitle')}
        >
          {dl === 'busy' ? (<><Loader2 size={13} className="animate-spin" /> {pct}%</>)
            : dl === 'done' ? (<><Check size={13} className="text-success" /> {t('map.saved')}</>)
            : (<><Download size={13} /> {t('map.offlineSave')}</>)}
        </button>
      )}
      {dl === 'error' && (
        <div className="absolute top-11 right-2 z-[500] bg-error/90 text-white text-[10px] rounded-lg px-2 py-1 max-w-[180px]">
          {dlMsg}
        </div>
      )}
    </div>
  );
}
