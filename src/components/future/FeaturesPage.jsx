import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import HowItWorks from './HowItWorks';
import CurrentFeatures from './CurrentFeatures';
import Requirements from './Requirements';
import SyncInfo from './SyncInfo';
import { useI18n } from '../../i18n/i18n';

export default function FeaturesPage() {
  const { t } = useI18n();
  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <CheckCircle2 size={20} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">{t('page.features.t')}</h1>
          <p className="text-sm text-stein">{t('page.features.s')}</p>
        </div>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-sm text-stein/60 mb-6 leading-relaxed max-w-2xl"
      >
        Alle Funktionen auf einen Blick — von der Funderfassung im Feld
        bis zum PDF-Export im Labor.
      </motion.p>

      <HowItWorks />
      <CurrentFeatures />
      <SyncInfo />
      <Requirements />

      {/* Link zur Roadmap / KI & Zukunft (am Handy sonst nicht erreichbar) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-6"
      >
        <Link
          to="/zukunft"
          className="group card p-5 flex items-center gap-4 hover:border-bernstein/40 transition-colors"
        >
          <div className="w-10 h-10 rounded-xl bg-bernstein/10 flex items-center justify-center shrink-0">
            <Sparkles size={20} className="text-bernstein" strokeWidth={1.5} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-waldboden">Wie geht es weiter?</p>
            <p className="text-xs text-stein/55">
              KI &amp; Zukunft — Roadmap, Visionen und geplante Features ansehen
            </p>
          </div>
          <ArrowRight
            size={18}
            className="text-stein/40 group-hover:text-bernstein group-hover:translate-x-0.5 transition-all shrink-0"
          />
        </Link>
      </motion.div>
    </div>
  );
}
