import { Settings as SettingsIcon } from 'lucide-react';
import Settings from '../components/settings/Settings';
import { useI18n } from '../i18n/i18n';

export default function SettingsPage() {
  const { t } = useI18n();
  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-stein/10 flex items-center justify-center">
          <SettingsIcon size={20} className="text-stein" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">{t('page.settings.t')}</h1>
          <p className="text-sm text-stein">{t('page.settings.s')}</p>
        </div>
      </div>

      <Settings />
    </div>
  );
}
