import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Loader2 } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * DeepZoomViewer – Tiefenzoom für ein Fund-Foto (IIIF-Stil) via OpenSeadragon.
 *
 * OpenSeadragon wird erst bei Bedarf vom CDN geladen (kein zusätzliches Bundle),
 * analog zum 3D-Viewer. Ein einzelnes Bild wird als „image"-TileSource gezeigt;
 * stufenloses Zoomen/Schwenken mit Maus, Touch (Pinch) und den Bedien-Buttons.
 *
 * Props:
 *  - url:   Bildquelle (Data-URL oder https-URL)
 *  - label: Bildunterschrift
 *  - onClose: schließt den Viewer
 */
const OSD_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/openseadragon/4.1.0/openseadragon.min.js';
const OSD_IMAGES = 'https://cdnjs.cloudflare.com/ajax/libs/openseadragon/4.1.0/images/';

let _osdPromise = null;
function loadOSD() {
  if (window.OpenSeadragon) return Promise.resolve(window.OpenSeadragon);
  if (_osdPromise) return _osdPromise;
  _osdPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = OSD_SRC;
    s.async = true;
    s.onload = () => resolve(window.OpenSeadragon);
    s.onerror = () => reject(new Error('OpenSeadragon konnte nicht geladen werden'));
    document.head.appendChild(s);
  });
  return _osdPromise;
}

export default function DeepZoomViewer({ url, label, onClose }) {
  const { t } = useI18n();
  const hostRef = useRef(null);
  const viewerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadOSD()
      .then((OSD) => {
        if (cancelled || !hostRef.current) return;
        viewerRef.current = OSD({
          element: hostRef.current,
          prefixUrl: OSD_IMAGES,
          tileSources: { type: 'image', url },
          showNavigator: false,
          showRotationControl: true,
          gestureSettingsTouch: { pinchToZoom: true, flickEnabled: true },
          maxZoomPixelRatio: 4,
          visibilityRatio: 1,
          constrainDuringPan: true,
        });
        setLoading(false);
      })
      .catch(() => { if (!cancelled) { setError(true); setLoading(false); } });

    return () => {
      cancelled = true;
      if (viewerRef.current) { try { viewerRef.current.destroy(); } catch { /* ignore */ } viewerRef.current = null; }
    };
  }, [url]);

  // ESC schließt
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-50 bg-black/90 flex flex-col" role="dialog" aria-modal="true">
      <div className="flex items-center justify-between px-4 h-12 text-white shrink-0">
        <span className="text-sm truncate">{label || t('zoom.title')}</span>
        <button onClick={onClose} aria-label={t('zoom.close')} title={t('zoom.close')}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/15 transition-colors">
          <X size={20} />
        </button>
      </div>
      <div className="relative flex-1">
        <div ref={hostRef} className="absolute inset-0" />
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center text-white/80 gap-2">
            <Loader2 size={20} className="animate-spin" /> {t('zoom.loading')}
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center text-white/80 text-sm px-6 text-center">
            {t('zoom.error')}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
