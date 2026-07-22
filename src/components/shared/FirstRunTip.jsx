import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, X } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * FirstRunTip – kontextbezogener Erstnutzer-Hinweis.
 * Wird genau einmal angezeigt (gemerkt per localStorage-Flag) und ist
 * jederzeit schließbar. Hilft Anfängern, ohne Stammnutzer zu stören.
 *
 * Props:
 *  - id: eindeutiger Schlüssel (localStorage-Flag), Pflicht
 *  - textKey: i18n-Schlüssel für den Hinweistext
 *  - text: alternativ direkter Text (überschreibt textKey)
 */
const PREFIX = 'ardoc-tip-';

export function tipSeen(id) {
  try { return localStorage.getItem(PREFIX + id) === '1'; } catch { return false; }
}

export default function FirstRunTip({ id, textKey, text }) {
  const { t } = useI18n();
  const [hidden, setHidden] = useState(() => tipSeen(id));

  if (!id) return null;

  const dismiss = () => {
    try { localStorage.setItem(PREFIX + id, '1'); } catch { /* ignore */ }
    setHidden(true);
  };

  const body = text || (textKey ? t(textKey) : '');

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.25 }}
          className="flex items-start gap-3 p-3.5 mb-4 rounded-xl bg-bernstein/10 border border-bernstein/25"
          role="status"
        >
          <Lightbulb size={18} className="text-bernstein shrink-0 mt-0.5" strokeWidth={1.75} />
          <p className="flex-1 text-sm text-waldboden/90 leading-relaxed">{body}</p>
          <button
            type="button"
            onClick={dismiss}
            title={t('tip.dismiss')}
            aria-label={t('tip.dismiss')}
            className="shrink-0 -mt-0.5 -mr-0.5 p-1 rounded-lg text-stein/50 hover:text-waldboden hover:bg-bernstein/15 transition-colors"
          >
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
