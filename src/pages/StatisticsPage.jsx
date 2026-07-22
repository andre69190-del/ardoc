import { BarChart3 } from 'lucide-react';
import Dashboard from '../components/dashboard/Dashboard';
import AdvancedStats from '../components/dashboard/AdvancedStats';
import { useI18n } from '../i18n/i18n';

export default function StatisticsPage() {
  const { t } = useI18n();
  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <BarChart3 size={20} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">{t('page.stats.t')}</h1>
          <p className="text-sm text-stein">{t('page.stats.s')}</p>
        </div>
      </div>

      <Dashboard />

      <div className="mt-8 mb-3 flex items-center gap-2">
        <div className="h-px flex-1 bg-sand-200" />
        <span className="text-xs font-semibold text-stein/50 uppercase tracking-wider">Erweiterte Analysen</span>
        <div className="h-px flex-1 bg-sand-200" />
      </div>

      <AdvancedStats />
    </div>
  );
}
