import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Share } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';
import { getInstallState, subscribeInstall, promptInstall } from '../../lib/installPrompt';

/**
 * Einstellungen → „App installieren".
 * Erscheint NUR, wenn die App noch nicht installiert ist und der Browser die
 * Installation anbietet (oder iOS-Safari → manuelle Anleitung).
 */
export default function InstallSection() {
  const { t } = useI18n();
  const [state, setState] = useState(getInstallState);

  useEffect(() => subscribeInstall(setState), []);

  // Bereits installiert oder keine Installation möglich → nichts anzeigen.
  if (state.installed) return null;
  if (!state.canInstall && !state.iosHint) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center shrink-0">
          <Download size={20} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="font-serif text-base text-waldboden leading-tight">{t('install.title')}</h3>
          <p className="text-xs text-stein/60">{t('install.body')}</p>
        </div>
      </div>

      {state.iosHint ? (
        <p className="text-sm text-stein/70 flex items-center gap-1.5 flex-wrap">
          {t('install.iosA')} <Share size={14} className="inline text-info" /> {t('install.iosB')}
        </p>
      ) : (
        <button
          type="button"
          onClick={() => promptInstall()}
          className="px-4 py-2.5 rounded-xl bg-terracotta text-white text-sm font-medium hover:bg-terracotta-700 transition-colors flex items-center gap-2"
        >
          <Download size={16} /> {t('install.btn')}
        </button>
      )}
    </motion.div>
  );
}
