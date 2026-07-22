import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, Upload, ChevronDown, ExternalLink } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';
import { useToast } from '../../context/ToastContext';

/**
 * ScanHelper – 3D-Modell zum Fund hinzufügen.
 * Zwei Wege:
 *   1) Link zu einer .glb/.gltf-Datei oder einem Sketchfab-Modell (empfohlen für
 *      große Modelle – kein Speicherballast).
 *   2) Direkter Upload einer .glb/.gltf-Datei (als data-URL gespeichert).
 * Plus eine Anleitung mit kostenlosen Scan-Apps, die Handyfotos zu glTF/GLB machen.
 * Die Anzeige (drehbar + AR/VR) übernimmt die bestehende Model3D-Komponente.
 */

// Apps, die aus Handyfotos ein 3D-Modell (glTF/GLB) erzeugen.
const SCAN_APPS = [
  { name: 'Polycam', url: 'https://poly.cam', note: 'iOS · Android · Web — glTF-Export (Gratis-Stufe)' },
  { name: 'KIRI Engine', url: 'https://www.kiriengine.app', note: 'Android · iOS · Web — GLB/glTF-Export' },
  { name: 'Scaniverse', url: 'https://scaniverse.com', note: 'iOS · Android — kostenlos' },
  { name: 'Luma AI', url: 'https://lumalabs.ai', note: 'iOS — KI-basierte 3D-Erfassung' },
  { name: 'Apple Object Capture', url: 'https://developer.apple.com/augmented-reality/object-capture/', note: 'iPhone/iPad/Mac — USDZ/glTF' },
];

const MAX_MB = 20;

export default function ScanHelper({ value, onChange }) {
  const { t } = useI18n();
  const toast = useToast();
  const [open, setOpen] = useState(false);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const name = (file.name || '').toLowerCase();
    if (!name.endsWith('.glb') && !name.endsWith('.gltf')) { toast.error(t('scan.badType')); return; }
    if (file.size > MAX_MB * 1024 * 1024) { toast.error(t('scan.tooBig').replace('{mb}', MAX_MB)); return; }
    const mime = name.endsWith('.glb') ? 'model/gltf-binary' : 'model/gltf+json';
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      const comma = res.indexOf(',');
      if (comma < 0) { toast.error(t('scan.badType')); return; }
      // mime sicher setzen (Browser erkennt .glb oft nicht korrekt)
      onChange(`data:${mime};base64,` + res.slice(comma + 1));
      toast.success(t('scan.added'));
    };
    reader.onerror = () => toast.error(t('scan.badType'));
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-waldboden mb-1.5">{t('form.model')}</label>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          value={value && value.startsWith('data:') ? '' : value}
          onChange={(e) => onChange(e.target.value)}
          className="input flex-1"
          placeholder={t('form.model.ph')}
          disabled={!!value && value.startsWith('data:')}
        />
        <label className="btn-secondary text-sm flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
          <Upload size={15} /> {t('scan.upload')}
          <input type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" className="hidden" onChange={onFile} />
        </label>
      </div>

      {value && value.startsWith('data:') && (
        <div className="mt-1.5 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 text-success-700"><Box size={13} /> {t('scan.fileLoaded')}</span>
          <button type="button" onClick={() => onChange('')} className="text-error/60 hover:text-error">{t('common.clear')}</button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-terracotta hover:text-terracotta-700"
      >
        <Box size={13} /> {t('scan.helperTitle')}
        <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 rounded-xl border border-sand-100 bg-sand-50/50 p-3 text-xs text-stein/70 leading-relaxed">
              <p className="mb-2">{t('scan.helperIntro')}</p>
              <ol className="list-decimal ml-4 space-y-1 mb-3">
                <li>{t('scan.step1')}</li>
                <li>{t('scan.step2')}</li>
                <li>{t('scan.step3')}</li>
              </ol>
              <p className="font-semibold text-stein/60 mb-1">{t('scan.appsTitle')}</p>
              <ul className="space-y-1">
                {SCAN_APPS.map((a) => (
                  <li key={a.name} className="flex items-start gap-1.5">
                    <a href={a.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-terracotta hover:text-terracotta-700 font-medium shrink-0">
                      <ExternalLink size={11} /> {a.name}
                    </a>
                    <span className="text-stein/50">— {a.note}</span>
                  </li>
                ))}
              </ul>
              <p className="font-semibold text-stein/60 mt-3 mb-1">{t('scan.pgTitle')}</p>
              <ul className="list-disc ml-4 space-y-1">
                <li>{t('scan.pg1')}</li>
                <li>{t('scan.pg2')}</li>
                <li>{t('scan.pg3')}</li>
                <li>{t('scan.pg4')}</li>
              </ul>
              <p className="mt-2 text-[11px] text-stein/45">{t('scan.tip')}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
