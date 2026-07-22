import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';
import { getTheme, setTheme } from '../../lib/theme';

const OPTIONS = [
  { value: 'light', icon: Sun, key: 'theme.light' },
  { value: 'dark', icon: Moon, key: 'theme.dark' },
  { value: 'system', icon: Monitor, key: 'theme.system' },
];

export default function ThemeSection() {
  const { t } = useI18n();
  const [theme, setThemeState] = useState(getTheme);

  const choose = (v) => { setThemeState(v); setTheme(v); };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
      <h3 className="text-xs font-semibold text-stein/60 uppercase tracking-wider mb-1">{t('set.theme')}</h3>
      <p className="text-xs text-stein/60 mb-3">{t('set.themeDesc')}</p>
      <div className="grid grid-cols-3 gap-2 max-w-md">
        {OPTIONS.map((o) => {
          const Icon = o.icon;
          const active = theme === o.value;
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => choose(o.value)}
              className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border transition-colors ${
                active ? 'border-terracotta bg-terracotta/10 text-terracotta' : 'border-sand text-stein hover:border-terracotta/40'
              }`}
            >
              <Icon size={18} strokeWidth={1.5} />
              <span className="text-xs font-medium">{t(o.key)}</span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
