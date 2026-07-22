import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Settings } from 'lucide-react';
import { isAiAvailable, suggestFromPhoto } from '../../lib/aiAssistant';
import { isCloudAiEnabled, cloudSuggestFromPhoto, isAnyAiAvailable } from '../../lib/cloudAi';
import { useI18n } from '../../i18n/i18n';

/**
 * PhotoAiSuggest – steht direkt unter den Fotos und schlägt aus dem ersten Foto
 * Fundtyp/Material/Epoche vor. Nutzt automatisch Cloud-KI (wenn eingeschaltet),
 * sonst On-Device. Ist keine KI aktiv, erscheint ein Hinweis (statt nichts),
 * wie man sie einschaltet.
 *
 * @param {string} dataUrl – base64 des ersten Fotos
 * @param {(r:{findType,material,epoch})=>void} onResult – fügt die Vorschläge ein
 */
export default function PhotoAiSuggest({ dataUrl, onResult }) {
  const { t, lang } = useI18n();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  if (!dataUrl) return null;

  // Keine KI verfügbar → Hinweis statt unsichtbarem Knopf.
  if (!isAnyAiAvailable()) {
    return (
      <p className="mt-2 text-xs text-stein/55 flex items-center gap-1.5 flex-wrap">
        <Sparkles size={13} className="text-stein/40" />
        {t('photoai.offHint')}
        <Link to="/settings" className="inline-flex items-center gap-1 text-terracotta hover:text-terracotta-700 font-medium">
          <Settings size={12} /> {t('photoai.enable')}
        </Link>
      </p>
    );
  }

  const run = async () => {
    setBusy(true); setMsg('');
    try {
      const r = isCloudAiEnabled()
        ? await cloudSuggestFromPhoto(dataUrl, lang)
        : await suggestFromPhoto(dataUrl, lang);
      if (r && (r.findType || r.material || r.epoch)) {
        onResult?.(r);
        setMsg(t('photoai.done'));
      } else {
        setMsg(t('photoai.none'));
      }
    } catch {
      setMsg(t('photoai.none'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-2 flex items-center gap-2 flex-wrap">
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-info-700 bg-info/10 hover:bg-info/20 px-3 py-1.5 rounded-full transition-colors disabled:opacity-60"
        title={t('photoai.hint')}
      >
        🤖📷 {busy ? t('photoai.busy') : t('photoai.suggest')}
      </button>
      {msg && <span className="text-xs text-stein/55">{msg}</span>}
    </div>
  );
}
