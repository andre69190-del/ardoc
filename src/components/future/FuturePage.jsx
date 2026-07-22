import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import AiDemo from './AiDemo';
import VrDemo from './VrDemo';
import ExpertQuotes from './ExpertQuotes';
import FutureFeatures from './FutureFeatures';
import FeedbackBanner from './FeedbackBanner';
import { useI18n } from '../../i18n/i18n';

export default function FuturePage() {
  const { t } = useI18n();
  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-bernstein/10 flex items-center justify-center">
          <Sparkles size={20} className="text-bernstein" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">{t('page.future.t')}</h1>
          <p className="text-sm text-stein">{t('page.future.s')}</p>
        </div>
      </div>

      {/* Intro */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-sm text-stein/60 mb-6 leading-relaxed max-w-2xl"
      >
        Diese Seite zeigt, wohin die Reise geht. <span className="text-success font-medium">Grün
        markiert</span> ist bereits in ARDOC umgesetzt (z. B. Foto-Bestimmung, AR/VR-Ansicht,
        Profilzeichnungen). Die übrigen Mockups illustrieren das weitere Potenzial von KI und
        digitalen Werkzeugen in der Archäologie.
      </motion.p>

      <div className="space-y-6">
        <AiDemo />
        <VrDemo />
        <ExpertQuotes />
        <FutureFeatures />
        <FeedbackBanner />
      </div>
    </div>
  );
}
