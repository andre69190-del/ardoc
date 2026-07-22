import { motion } from 'framer-motion';
import { useMode } from '../../context/ModeContext';
import { useI18n } from '../../i18n/i18n';
import { Monitor, Smartphone, MonitorSmartphone } from 'lucide-react';

/**
 * Toggle-Switch: 📱 Feld ↔ 🖥 Labor ↔ Auto
 * Default = Auto (gerätebasierte Erkennung).
 */
export default function ModeToggle({ compact = false }) {
  const { mode, setMode, isOverridden, screenMode } = useMode();
  const { t } = useI18n();

  // Zyklisch: Auto → Feld → Labor → Auto
  const cycle = () => {
    if (!isOverridden) {
      // Auto → Feld
      setMode('field');
    } else if (mode === 'field') {
      // Feld → Labor
      setMode('lab');
    } else {
      // Labor → Auto
      setMode(null);
    }
  };

  const label = !isOverridden ? t('mode.auto') : mode === 'field' ? t('mode.field') : t('mode.lab');
  const IconComp = !isOverridden ? MonitorSmartphone : mode === 'field' ? Smartphone : Monitor;

  if (compact) {
    return (
      <button
        onClick={cycle}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-waldboden/5 hover:bg-waldboden/10 transition-colors text-xs font-medium text-waldboden"
        aria-label={`${t('mode.label')}: ${label}`}
        title={!isOverridden ? `${t('mode.auto')} (${screenMode === 'field' ? t('mode.field') : t('mode.lab')} ${t('mode.detected')})` : `${t('mode.manual')}: ${label}`}
      >
        <IconComp size={14} strokeWidth={1.8} />
        <span className="hidden min-[400px]:inline">{label}</span>
      </button>
    );
  }

  // Volle Version für Sidebar im Labor-Modus
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={cycle}
        className="relative flex items-center gap-2 px-3 py-1.5 rounded-lg bg-waldboden/20 hover:bg-waldboden/30 transition-colors cursor-pointer"
        aria-label={`${t('mode.label')}: ${label}`}
      >
        <motion.div
          className="w-6 h-6 rounded-full bg-white shadow-sm flex items-center justify-center"
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        >
          <IconComp size={13} strokeWidth={2} className="text-waldboden" />
        </motion.div>
        <span className="text-xs font-medium text-kalkstein/90">{label}</span>
      </button>
    </div>
  );
}
