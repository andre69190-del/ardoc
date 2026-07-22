import { useState } from 'react';
import { Lock, Download, RefreshCw, Mail } from 'lucide-react';
import { exportMyData } from '../../lib/privacyService';
import { useI18n } from '../../i18n/i18n';

/**
 * Sperr-Bildschirm bei abgelaufener/ungültiger Lizenz.
 * Wichtig: Der Datenexport bleibt immer möglich (DSGVO – keine Datengeiselhaft).
 */
export default function LicenseGate({ info, onRecheck }) {
  const { t, lang } = useI18n();
  const [exporting, setExporting] = useState(false);
  const [rechecking, setRechecking] = useState(false);

  const fmt = (d) => {
    if (!d) return null;
    try { return new Date(d).toLocaleDateString(lang === 'en' ? 'en-GB' : 'de-DE'); } catch { return null; }
  };
  const until = fmt(info?.effectiveUntil);

  const handleExport = async () => {
    setExporting(true);
    try { await exportMyData(); } catch {} finally { setExporting(false); }
  };
  const handleRecheck = async () => {
    setRechecking(true);
    try { await onRecheck?.(); } finally { setRechecking(false); }
  };

  return (
    <div className="min-h-screen bg-waldboden flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-kalkstein rounded-2xl p-8 text-center shadow-elevated">
        <div className="w-14 h-14 rounded-2xl bg-terracotta/10 flex items-center justify-center mx-auto mb-4">
          <Lock size={26} className="text-terracotta" />
        </div>
        <h1 className="font-serif text-2xl text-waldboden mb-2">{t('lic.title')}</h1>
        <p className="text-sm text-stein/70 leading-relaxed mb-1">
          {t('lic.expired')}{until ? ` (${t('lic.validUntil')} ${until})` : ''}.
          {' '}{t('lic.renewMsg')}
        </p>
        {info?.customer && (
          <p className="text-xs text-stein/40 mb-4">{t('lic.licensee')}: {info.customer}</p>
        )}

        <a
          href="mailto:massbots.walldorf@gmail.com?subject=ARDOC%20Lizenz%20verl%C3%A4ngern"
          className="inline-flex items-center gap-2 text-sm font-medium text-terracotta hover:text-terracotta-700 mb-6"
        >
          <Mail size={15} /> {t('lic.renew')}
        </a>

        <div className="border-t border-sand-200 pt-5 space-y-3">
          <p className="text-xs text-stein/50">
            {t('lic.dataYours')}
          </p>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="btn-secondary w-full flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Download size={15} /> {exporting ? t('lic.exporting') : t('lic.exportData')}
          </button>
          <button
            onClick={handleRecheck}
            disabled={rechecking}
            className="w-full flex items-center justify-center gap-2 text-sm text-stein/60 hover:text-waldboden py-2 disabled:opacity-50"
          >
            <RefreshCw size={14} className={rechecking ? 'animate-spin' : ''} /> {t('lic.recheck')}
          </button>
        </div>
      </div>
    </div>
  );
}
