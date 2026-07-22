import { useState, useRef, useCallback } from 'react';
import { ScanText, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToast } from '../../context/ToastContext';
import { useI18n } from '../../i18n/i18n';

/**
 * OcrButton – Texterkennung aus einem Foto (z.B. handschriftlicher/gedruckter
 * Fundzettel) direkt im Browser via tesseract.js (lazy geladen, deu+eng).
 * Der erkannte Text wird per onResult zurückgegeben (z.B. ins Notizfeld).
 *
 * Hinweis: Beim ersten Aufruf werden die Sprachdaten einmalig geladen
 * (benötigt Internet); danach stehen sie im Cache.
 *
 * @param {Function} onResult  – Callback mit erkanntem Text
 * @param {boolean}  large     – größere Touch-Variante
 */
export default function OcrButton({ onResult, large = false }) {
  const { t } = useI18n();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef(null);

  const handleFile = useCallback(async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setProgress(0);
    try {
      const Tesseract = (await import('tesseract.js')).default;
      const { data } = await Tesseract.recognize(file, 'deu+eng', {
        logger: (m) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });
      const text = (data?.text || '').trim();
      if (text) {
        onResult?.(text);
        toast.success(t('ocr.done'));
      } else {
        toast.error(t('ocr.empty'));
      }
    } catch (err) {
      console.error('[ARDOC] OCR error:', err);
      toast.error(t('ocr.failed'));
    } finally {
      setBusy(false);
      setProgress(0);
    }
  }, [onResult, toast, t]);

  const size = large ? 18 : 15;

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        className="hidden"
      />
      <motion.button
        type="button"
        whileTap={{ scale: 0.95 }}
        onClick={() => !busy && inputRef.current?.click()}
        disabled={busy}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-stein/70 hover:text-terracotta transition-colors disabled:opacity-60"
        title={t('ocr.button')}
      >
        {busy ? <Loader2 size={size} className="animate-spin" /> : <ScanText size={size} strokeWidth={1.8} />}
        <span>{busy ? `${t('ocr.running')} ${progress}%` : t('ocr.button')}</span>
      </motion.button>
    </>
  );
}
