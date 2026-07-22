import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, PlusCircle, Search, BookOpen,
  ArrowRight, MapPin,
} from 'lucide-react';
import db from '../db';
import { FIND_TYPES, STATUSES, STATUS_COLORS } from '../utils/constants';
import { useI18n } from '../i18n/i18n';
import FundTypeIcon from '../components/shared/FundTypeIcon';
import FindCard from '../components/finds/FindCard';
import FindMap from '../components/finds/FindMap';
import FirstRunTip from '../components/shared/FirstRunTip';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { t, tv } = useI18n();
  const finds = useLiveQuery(() => db.finds.toArray());
  const diaryCount = useLiveQuery(() => db.diaryEntries.count());
  const recentFinds = useLiveQuery(() =>
    db.finds.orderBy('createdAt').reverse().limit(4).toArray()
  );

  const total = finds?.length || 0;

  // Stats by type
  const byType = {};
  FIND_TYPES.forEach((t) => { byType[t] = 0; });
  finds?.forEach((f) => { byType[f.findType] = (byType[f.findType] || 0) + 1; });

  // Stats by status
  const byStatus = {};
  STATUSES.forEach((s) => { byStatus[s] = 0; });
  finds?.forEach((f) => { byStatus[f.status] = (byStatus[f.status] || 0) + 1; });

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <LayoutDashboard size={20} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">{t('nav.dashboard')}</h1>
          <p className="text-sm text-stein">{t('dash.s')}</p>
        </div>
      </div>

      {/* Erstnutzer-Hinweis: nur solange noch kein Fund erfasst wurde */}
      {finds && total === 0 && (
        <FirstRunTip id="dash-firstfind" textKey="tip.firstFind" />
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/erfassen')}
          className="card p-4 flex items-center gap-3 hover:shadow-card-hover transition-shadow text-left"
        >
          <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center shrink-0">
            <PlusCircle size={20} className="text-success" />
          </div>
          <div>
            <p className="text-sm font-semibold text-waldboden">{t('dash.recordFind')}</p>
            <p className="text-xs text-stein/50">{t('dash.recordFindSub')}</p>
          </div>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/funde')}
          className="card p-4 flex items-center gap-3 hover:shadow-card-hover transition-shadow text-left"
        >
          <div className="w-10 h-10 rounded-xl bg-bernstein/10 flex items-center justify-center shrink-0">
            <Search size={20} className="text-bernstein" />
          </div>
          <div>
            <p className="text-sm font-semibold text-waldboden">{t('dash.findsTitle')}</p>
            <p className="text-xs text-stein/50">{total} {t('dash.findsRec')}</p>
          </div>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/tagebuch')}
          className="card p-4 flex items-center gap-3 hover:shadow-card-hover transition-shadow text-left"
        >
          <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center shrink-0">
            <BookOpen size={20} className="text-info" />
          </div>
          <div>
            <p className="text-sm font-semibold text-waldboden">{t('dash.diary')}</p>
            <p className="text-xs text-stein/50">{diaryCount ?? 0} {t('dash.diaryEntries')}</p>
          </div>
        </motion.button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {/* Types – klickbar: führt zur gefilterten Fundliste */}
        {FIND_TYPES.filter((ty) => byType[ty] > 0).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => navigate(`/funde?type=${encodeURIComponent(type)}`)}
            title={`${t('dash.showTypeFinds')} ${tv(type)}`}
            aria-label={`${t('dash.showTypeFinds')} ${tv(type)}`}
            className="card p-3 flex items-center gap-3 text-left w-full hover:shadow-card-hover hover:border-terracotta/30 transition-all focus:outline-none focus:ring-2 focus:ring-terracotta/40"
          >
            <FundTypeIcon type={type} size={18} withBg />
            <div>
              <p className="text-lg font-semibold text-waldboden">{byType[type]}</p>
              <p className="text-xs text-stein/50">{tv(type)}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Status Overview */}
      {total > 0 && (
        <div className="card p-4 mb-6">
          <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider mb-3">{t('dash.statusDist')}</h3>
          <div className="flex gap-1 h-3 rounded-full overflow-hidden bg-sand-light">
            {STATUSES.map((s) => {
              const pct = total > 0 ? (byStatus[s] / total) * 100 : 0;
              if (pct === 0) return null;
              const colors = STATUS_COLORS[s];
              return (
                <div
                  key={s}
                  className={`${colors.dot} transition-all`}
                  style={{ width: `${pct}%` }}
                  title={`${tv(s)}: ${byStatus[s]}`}
                />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
            {STATUSES.map((s) => byStatus[s] > 0 && (
              <span key={s} className="text-xs text-stein/60">
                <span className={`inline-block w-2 h-2 rounded-full ${STATUS_COLORS[s].dot} mr-1`} />
                {tv(s)}: {byStatus[s]}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Fundorte Map Widget */}
      {finds && finds.some((f) => f.latitude != null && f.longitude != null) && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin size={12} /> {t('dash.sites')}
            </h3>
            <button
              onClick={() => navigate('/funde')}
              className="text-xs text-terracotta hover:text-terracotta-700 font-medium flex items-center gap-1"
            >
              {t('dash.mapView')} <ArrowRight size={12} />
            </button>
          </div>
          <FindMap finds={finds} className="h-[280px]" />
        </div>
      )}

      {/* Recent Finds */}
      {recentFinds && recentFinds.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider">{t('dash.recent')}</h3>
            <button
              onClick={() => navigate('/funde')}
              className="text-xs text-terracotta hover:text-terracotta-700 font-medium flex items-center gap-1"
            >
              {t('dash.showAll')} <ArrowRight size={12} />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {recentFinds.map((find, i) => (
              <FindCard key={find.id} find={find} index={i} variant="card" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
