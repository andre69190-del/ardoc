import { motion } from 'framer-motion';
import { Info, Check, Settings as SettingsIcon, Wifi, Smartphone, Usb, Cloud, KeyRound } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * Requirements – „Was ist möglich/vorbereitet & welche Voraussetzungen?"
 *
 * Gut sichtbar auf der Features-Seite. Erklärt zu jeder Funktion mit besonderen
 * Voraussetzungen, was nötig ist (Browser, Konto, Internet, Gerät, KI-Schalter)
 * und was bereits vorbereitet ist (z. B. Archiv-Deposit-Paket).
 */
const ITEMS = [
  { icon: SettingsIcon, key: 'req.voice' },
  { icon: Cloud, key: 'req.cloud' },
  { icon: Cloud, key: 'req.ondevice' },
  { icon: Cloud, key: 'req.classify' },
  { icon: Wifi, key: 'req.zoom' },
  { icon: Smartphone, key: 'req.ar' },
  { icon: Usb, key: 'req.live' },
  { icon: Wifi, key: 'req.realtime' },
  { icon: KeyRound, key: 'req.account' },
  { icon: KeyRound, key: 'req.deposit' },
  { icon: Smartphone, key: 'req.photogram' },
];

export default function Requirements() {
  const { t } = useI18n();
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="card p-6 mt-6"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
          <Info size={20} className="text-info" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="font-serif text-lg text-waldboden">{t('req.title')}</h3>
          <p className="text-xs text-stein/55">{t('req.sub')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mt-4">
        {ITEMS.map(({ icon: Icon, key }) => (
          <div key={key} className="flex gap-3 p-3 rounded-xl border border-sand-100/70 bg-sand-50/40">
            <div className="w-8 h-8 rounded-lg bg-info/10 flex items-center justify-center shrink-0">
              <Icon size={15} className="text-info" strokeWidth={1.6} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-waldboden">{t(key)}</p>
              <p className="text-xs text-stein/60 leading-relaxed mt-0.5">
                <span className="inline-flex items-center gap-1 text-info-700 font-medium">
                  <Check size={12} /> {t('req.needLabel')}:
                </span>{' '}
                {t(key + 'R')}
              </p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-[11px] text-stein/45 mt-3 leading-relaxed">{t('req.note')}</p>
    </motion.div>
  );
}
