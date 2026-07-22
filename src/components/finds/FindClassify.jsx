import { useState } from 'react';
import { ScanSearch, Loader2 } from 'lucide-react';
import { cloudClassifyFind, isCloudAiEnabled } from '../../lib/cloudAi';
import { useI18n } from '../../i18n/i18n';
import { useToast } from '../../context/ToastContext';

/**
 * FindClassify – vertiefte KI-Klassifikation aus dem Fund-Foto (Schwerpunkt
 * Keramik): Warenart, Form, Verzierung, Datierung + Alternativen. Nutzt die
 * Cloud-KI-Vision. Ergebnis lässt sich in die Interpretation übernehmen.
 * Hinweis: Vision-LLM-Einschätzung, kein trainiertes Fachmodell – stets prüfen.
 *
 * Props:
 *  - photos: Array der Fund-Fotos ({ dataUrl })
 *  - onApply: (text) => void – übernimmt die Klassifikation in die Interpretation
 */
export default function FindClassify({ photos = [], onApply }) {
  const { t, lang } = useI18n();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const enabled = isCloudAiEnabled();
  const photo = photos.find((p) => p?.dataUrl);

  if (!photo) return null;

  const run = async () => {
    if (!enabled) { toast.info?.(t('classify.needCloud')); return; }
    setBusy(true); setResult(null);
    try {
      const r = await cloudClassifyFind(photo.dataUrl, lang);
      if (r && (r.ware || r.form || r.dating || r.decoration)) setResult(r);
      else toast.info?.(t('classify.none'));
    } catch (e) {
      toast.error?.(e?.message === 'cloud-off' ? t('classify.needCloud') : t('classify.failed'));
    } finally { setBusy(false); }
  };

  const asText = (r) => {
    const parts = [];
    if (r.ware) parts.push(`${t('classify.ware')}: ${r.ware}`);
    if (r.form) parts.push(`${t('classify.form')}: ${r.form}`);
    if (r.decoration) parts.push(`${t('classify.decoration')}: ${r.decoration}`);
    if (r.dating) parts.push(`${t('classify.dating')}: ${r.dating}`);
    if (r.alternatives?.length) parts.push(`${t('classify.alternatives')}: ${r.alternatives.join(', ')}`);
    return `${t('classify.prefix')}: ${parts.join('; ')}`;
  };

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={run}
        disabled={busy}
        title={t('classify.hint')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta hover:text-terracotta-700 disabled:opacity-60"
      >
        {busy ? <Loader2 size={14} className="animate-spin" /> : <ScanSearch size={14} />}
        {busy ? t('classify.busy') : t('classify.run')}
      </button>
      {!enabled && (
        <p className="text-[11px] text-stein/50 mt-1">{t('classify.offHint')}</p>
      )}
      {result && (
        <div className="mt-2 rounded-xl border border-terracotta/25 bg-terracotta/5 p-3 text-xs text-waldboden space-y-1">
          {result.ware && <p><span className="font-semibold">{t('classify.ware')}:</span> {result.ware}</p>}
          {result.form && <p><span className="font-semibold">{t('classify.form')}:</span> {result.form}</p>}
          {result.decoration && <p><span className="font-semibold">{t('classify.decoration')}:</span> {result.decoration}</p>}
          {result.dating && <p><span className="font-semibold">{t('classify.dating')}:</span> {result.dating}</p>}
          {result.confidence && <p><span className="font-semibold">{t('classify.confidence')}:</span> {result.confidence}</p>}
          {result.alternatives?.length > 0 && (
            <p><span className="font-semibold">{t('classify.alternatives')}:</span> {result.alternatives.join(', ')}</p>
          )}
          <div className="flex items-center gap-3 pt-1">
            <button type="button" onClick={() => onApply?.(asText(result))}
              className="text-terracotta hover:text-terracotta-700 font-medium">
              {t('classify.apply')}
            </button>
          </div>
          <p className="text-[10px] text-stein/50 pt-0.5">{t('classify.disclaimer')}</p>
        </div>
      )}
    </div>
  );
}
