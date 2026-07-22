import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';

/**
 * Einfacher einzelner Marker-Icon für MiniMap.
 */
const singleMarkerIcon = L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="32" viewBox="0 0 24 32">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 9 12 20 12 20s12-11 12-20C24 5.37 18.63 0 12 0z" fill="#C75B39"/>
    <circle cx="12" cy="11" r="5" fill="white" opacity="0.9"/>
    <circle cx="12" cy="11" r="2.5" fill="#C75B39"/>
  </svg>`,
  className: 'ardoc-marker',
  iconSize: [24, 32],
  iconAnchor: [12, 32],
});

/**
 * MiniMap – Kleine, nicht-interaktive Karte die einen einzelnen Punkt zeigt.
 * Für FindDetail und Dashboard-Widget.
 *
 * @param {number} latitude
 * @param {number} longitude
 * @param {string} className
 * @param {number} zoom
 * @param {boolean} interactive  +/- Zoom, Verschieben, Pinch & Doppelklick erlauben
 *                               (Mausrad bleibt aus, damit das Seiten-Scrollen funktioniert)
 */
export default function MiniMap({ latitude, longitude, className = '', zoom = 14, interactive = true }) {
  if (latitude == null || longitude == null) return null;

  return (
    <div className={`rounded-xl overflow-hidden ${className}`}>
      <MapContainer
        center={[latitude, longitude]}
        zoom={zoom}
        scrollWheelZoom={false}
        dragging={interactive}
        zoomControl={interactive}
        doubleClickZoom={interactive}
        touchZoom={interactive}
        attributionControl={false}
        className="w-full h-full"
        style={{ minHeight: '100%' }}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <Marker position={[latitude, longitude]} icon={singleMarkerIcon} />
      </MapContainer>
    </div>
  );
}
