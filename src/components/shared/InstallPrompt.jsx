import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Share, X } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';
import { getInstallState, subscribeInstall, promptInstall } from '../../lib/installPrompt';

// Pro Sitzung nur einmal kurz einblenden (der dauerhafte Weg ist Einstellungen).
let shownThisSession = false;

/**
 * InstallPrompt – kurzer „App installieren"-Hinweis (Banner unten).
 * - Erscheint nur, wenn die App NICHT installiert ist und der Browser die
 *   Installation anbietet (bzw. iOS-Safari → manueller Hinweis).
 * - Blendet sich nach 2,5 s automatisch wieder aus.
 * - Dauerhaft installierbar über Einstellungen → „App installieren".
 */
export default function InstallPrompt() {
  const { t } = useI18n();
  const [state, setState] = useState(getInstallState);
  const [show, setShow] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const unsub = subscribeInstall(setState);
    return unsub;
  }, []);

  // Einmalig kurz einblenden, sobald installierbar und noch nicht gezeigt.
  useEffect(() => {
    if (shownThisSession) return;
    if (state.installed) return;
    if (!state.canInstall && !state.iosHint) return;

    shownThisSession = true;
    setShow(true);
    timerRef.current = setTimeout(() => setShow(false), 2500); // nach 2,5 s ausblenden
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [state.canInstall, state.iosHint, state.installed]);

  const onInstall = async () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    await promptInstall();
    setShow(false);
  };

  const dismiss = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setShow(false);
  };

  if (!show || state.installed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed left-1/2 -translate-x-1/2 bottom-20 sm:bottom-4 z-[60] w-[calc(100%-1.5rem)] max-w-md"
      >
        <div className="card shadow-elevated border border-terracotta/20 p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center shrink-0">
            <Download size={20} className="text-terracotta" strokeWidth={1.5} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-waldboden leading-tight">{t('install.title')}</p>
            {state.iosHint ? (
              <p className="text-xs text-stein/60 mt-0.5 flex items-center gap-1 flex-wrap">
                {t('install.iosA')} <Share size={12} className="inline text-info" /> {t('install.iosB')}
              </p>
            ) : (
              <p className="text-xs text-stein/60 mt-0.5">{t('install.body')}</p>
            )}
          </div>

          {state.canInstall && (
            <button
              type="button"
              onClick={onInstall}
              className="shrink-0 px-3 py-2 rounded-xl bg-terracotta text-white text-sm font-medium hover:bg-terracotta-700 transition-colors"
            >
              {t('install.btn')}
            </button>
          )}

          <button
            type="button"
            onClick={dismiss}
            aria-label={t('install.later')}
            title={t('install.later')}
            className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-stein/50 hover:bg-sand-light transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
