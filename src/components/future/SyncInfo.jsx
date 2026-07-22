import { motion } from 'framer-motion';
import { RefreshCw, Smartphone, Laptop, Cloud, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * SyncInfo – erklärt gut sichtbar, wie die Synchronisation Feld → Labor läuft,
 * wie man sie testet und welche Probleme/Lösungen es gibt. Inklusive
 * Mehrgeräte-Szenario (mehrere Handys + ein Laptop).
 */
export default function SyncInfo() {
  const { t } = useI18n();
  const how = ['sync.h1', 'sync.h2', 'sync.h3', 'sync.h4'];
  const test = ['sync.t1', 'sync.t2', 'sync.t3', 'sync.t4'];
  const trouble = ['sync.p1', 'sync.p2', 'sync.p3', 'sync.p4', 'sync.p5', 'sync.p6', 'sync.p7'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="card p-6 mt-6"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
          <RefreshCw size={20} className="text-success" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="font-serif text-lg text-waldboden">{t('sync.title')}</h3>
          <p className="text-xs text-stein/55">{t('sync.intro')}</p>
        </div>
      </div>

      {/* Feld → Cloud → Labor (Visualisierung) */}
      <div className="flex items-center justify-center gap-3 my-4 text-stein/70">
        <div className="flex flex-col items-center gap-1"><Smartphone size={22} className="text-terracotta" /><span className="text-[10px]">{t('sync.field')}</span></div>
        <RefreshCw size={14} className="text-stein/30" />
        <div className="flex flex-col items-center gap-1"><Cloud size={22} className="text-info" /><span className="text-[10px]">Cloud</span></div>
        <RefreshCw size={14} className="text-stein/30" />
        <div className="flex flex-col items-center gap-1"><Laptop size={22} className="text-waldboden" /><span className="text-[10px]">{t('sync.lab')}</span></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-2">
        <div>
          <h4 className="text-sm font-semibold text-waldboden mb-2">{t('sync.howT')}</h4>
          <ol className="space-y-1.5">
            {how.map((k, i) => (
              <li key={k} className="flex gap-2 text-xs text-stein/70 leading-relaxed">
                <span className="shrink-0 w-4 h-4 rounded-full bg-terracotta/15 text-terracotta text-[10px] font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                {t(k)}
              </li>
            ))}
          </ol>
          <p className="text-xs text-info-700 bg-info/5 border border-info/15 rounded-lg p-2.5 mt-3 leading-relaxed">
            {t('sync.multi')}
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-waldboden mb-2">{t('sync.testT')}</h4>
          <ol className="space-y-1.5">
            {test.map((k, i) => (
              <li key={k} className="flex gap-2 text-xs text-stein/70 leading-relaxed">
                <span className="shrink-0 w-4 h-4 rounded-full bg-success/15 text-success text-[10px] font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                {t(k)}
              </li>
            ))}
          </ol>
          <p className="flex items-center gap-1.5 text-[11px] text-stein/55 mt-2">
            <CheckCircle2 size={13} className="text-success" /> {t('sync.statusHint')}
          </p>
        </div>
      </div>

      <h4 className="text-sm font-semibold text-waldboden mt-5 mb-2 flex items-center gap-1.5">
        <AlertTriangle size={15} className="text-bernstein" /> {t('sync.troubleT')}
      </h4>
      <div className="space-y-1.5">
        {trouble.map((k) => (
          <p key={k} className="text-xs text-stein/70 leading-relaxed border-l-2 border-bernstein/30 pl-2.5">{t(k)}</p>
        ))}
      </div>
    </motion.div>
  );
}
