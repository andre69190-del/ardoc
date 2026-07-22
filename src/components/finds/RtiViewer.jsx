import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Lightbulb } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * RtiViewer – „RTI-Lite": Mehrlicht-Ansicht.
 *
 * Echte RTI (Reflectance Transformation Imaging) berechnet aus vielen Fotos mit
 * unterschiedlichem Lichteinfall ein interaktiv beleuchtbares Bild. Diese leichte
 * Variante blättert mit einem Schieberegler durch eine Foto-Serie desselben
 * Objekts – so werden Oberflächen, Ritzungen und Verzierungen je nach Lichtwinkel
 * sichtbar. Tipp zur Aufnahme: gleiches Objekt, Kamera fix, Licht aus 6–12
 * Richtungen bewegen.
 *
 * Props: photos [{dataUrl,label}], onClose
 */
export default function RtiViewer({ photos = [], onClose }) {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  const n = photos.length;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (e.key === 'ArrowRight') setI((x) => Math.min(x + 1, n - 1));
      if (e.key === 'ArrowLeft') setI((x) => Math.max(x - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [n, onClose]);

  if (n === 0) return null;
  const cur = photos[Math.min(i, n - 1)];

  return createPortal(
    <div className="fixed inset-0 z-50 bg-black/90 flex flex-col" role="dialog" aria-modal="true">
      <div className="flex items-center justify-between px-4 h-12 text-white shrink-0">
        <span className="text-sm inline-flex items-center gap-2"><Lightbulb size={16} /> {t('rti.title')} ({i + 1}/{n})</span>
        <button onClick={onClose} aria-label={t('rti.close')} title={t('rti.close')}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/15 transition-colors">
          <X size={20} />
        </button>
      </div>
      <div className="flex-1 flex items-center justify-center overflow-hidden px-4">
        <img src={cur.dataUrl} alt={cur.label || ''} className="max-h-full max-w-full object-contain select-none" draggable={false} />
      </div>
      <div className="px-6 py-4 text-white shrink-0">
        <input
          type="range" min={0} max={n - 1} value={i}
          onChange={(e) => setI(Number(e.target.value))}
          className="w-full accent-terracotta"
          aria-label={t('rti.slider')}
        />
        <p className="text-center text-xs text-white/70 mt-2">{cur.label || ''} — {t('rti.hint')}</p>
      </div>
    </div>,
    document.body,
  );
}
