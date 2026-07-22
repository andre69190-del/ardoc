import { Suspense, lazy, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import {
  BarChart3, Calendar, TrendingUp, Hash,
} from 'lucide-react';
import db from '../../db';
import {
  FIND_TYPES, CONDITIONS, STATUSES, STATUS_COLORS,
} from '../../utils/constants';
import FundTypeIcon from '../shared/FundTypeIcon';
import StatusBadge from '../shared/StatusBadge';

/* ─── Lazy-load Recharts ────────────────────────────── */
const RechartsCharts = lazy(() => import('./DashboardCharts'));

/* ─── Fundtyp-Farben für Charts ─────────────────────── */
const TYPE_COLORS = {
  Keramik:     '#C75B39',
  Metall:      '#D4A84B',
  Knochen:     '#8B7355',
  Stein:       '#8B8680',
  Glas:        '#4A90D9',
  Baumaterial: '#6B4F3A',
  Organisch:   '#4A9D5B',
  Sonstiges:   '#A0998F',
};

const CONDITION_COLORS = {
  'Vollständig':      '#4A9D5B',
  'Gut erhalten':     '#D4A84B',
  'Fragmentiert':     '#C75B39',
  'Stark beschädigt': '#C0392B',
};

/* ─── Zahlenkachel ──────────────────────────────────── */
function StatTile({ icon: Icon, iconBg, iconColor, value, label, index, renderIcon }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="card p-4 flex items-center gap-3"
    >
      <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
        {renderIcon || <Icon size={20} className={iconColor} strokeWidth={1.5} />}
      </div>
      <div>
        <p className="text-2xl font-serif text-waldboden leading-none">{value}</p>
        <p className="text-xs text-stein/50 mt-0.5">{label}</p>
      </div>
    </motion.div>
  );
}

/* ─── Chart Loading Placeholder ─────────────────────── */
function ChartSkeleton() {
  return (
    <div className="card p-5 animate-pulse">
      <div className="h-4 w-32 bg-sand-100 rounded mb-4" />
      <div className="h-48 bg-sand-50 rounded-lg" />
    </div>
  );
}

/* ─── Haupt-Dashboard ───────────────────────────────── */
export default function Dashboard() {
  const finds = useLiveQuery(() => db.finds.toArray());
  const diaryEntries = useLiveQuery(() => db.diaryEntries.toArray());

  const stats = useMemo(() => {
    if (!finds) return null;

    const total = finds.length;

    // Grabungstage (eindeutige Daten aus Tagebuch)
    const diaryDays = new Set(diaryEntries?.map((e) => e.date) || []);
    const excavationDays = diaryDays.size;

    // Häufigster Fundtyp
    const typeCount = {};
    finds.forEach((f) => { typeCount[f.findType] = (typeCount[f.findType] || 0) + 1; });
    const topType = Object.entries(typeCount).sort((a, b) => b[1] - a[1])[0];

    // Funde diese Woche
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekAgoStr = weekAgo.toISOString().split('T')[0];
    const thisWeek = finds.filter((f) => f.findDate >= weekAgoStr).length;

    // Donut-Daten: Fundtyp-Verteilung
    const donutData = FIND_TYPES
      .map((t) => ({ name: t, value: typeCount[t] || 0, fill: TYPE_COLORS[t] }))
      .filter((d) => d.value > 0);

    // Balkendiagramm: Funde pro Tag (letzte 14 Tage)
    const barData = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const count = finds.filter((f) => f.findDate === dateStr).length;
      const dayLabel = d.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
      barData.push({ date: dayLabel, Funde: count });
    }

    // Erhaltungszustand-Verteilung
    const condCount = {};
    CONDITIONS.forEach((c) => { condCount[c] = 0; });
    finds.forEach((f) => { if (f.condition) condCount[f.condition] = (condCount[f.condition] || 0) + 1; });
    const condData = CONDITIONS
      .map((c) => ({ name: c, value: condCount[c], fill: CONDITION_COLORS[c] }))
      .filter((d) => d.value > 0);

    // Status-Verteilung
    const statusCount = {};
    STATUSES.forEach((s) => { statusCount[s] = 0; });
    finds.forEach((f) => { statusCount[f.status] = (statusCount[f.status] || 0) + 1; });

    return {
      total,
      excavationDays,
      topType: topType ? { name: topType[0], count: topType[1] } : null,
      thisWeek,
      donutData,
      barData,
      condData,
      statusCount,
    };
  }, [finds, diaryEntries]);

  // Ladezustand
  if (!finds || !stats) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="h-10 w-10 bg-sand-100 rounded-xl mb-2" />
              <div className="h-6 w-16 bg-sand-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Empty State
  if (stats.total === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-10 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-terracotta/10 flex items-center justify-center mx-auto mb-4">
          <BarChart3 size={28} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <h3 className="font-serif text-lg text-waldboden mb-1">Noch keine Statistiken</h3>
        <p className="text-sm text-stein/60">
          Erfasse deinen ersten Fund, um hier Diagramme und Auswertungen zu sehen.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Zahlenkacheln ──────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatTile
          icon={Hash}
          iconBg="bg-terracotta/10"
          iconColor="text-terracotta"
          value={stats.total}
          label="Gesamt-Funde"
          index={0}
        />
        <StatTile
          icon={Calendar}
          iconBg="bg-info/10"
          iconColor="text-info"
          value={stats.excavationDays}
          label="Grabungstage"
          index={1}
        />
        <StatTile
          icon={TrendingUp}
          renderIcon={stats.topType
            ? <FundTypeIcon type={stats.topType.name} size={20} />
            : undefined
          }
          iconBg="bg-bernstein/10"
          iconColor="text-bernstein"
          value={stats.topType ? stats.topType.name : '–'}
          label={stats.topType ? `${stats.topType.count}× – häufigster Typ` : 'Häufigster Typ'}
          index={2}
        />
        <StatTile
          icon={TrendingUp}
          iconBg="bg-success/10"
          iconColor="text-success"
          value={stats.thisWeek}
          label="Funde diese Woche"
          index={3}
        />
      </div>

      {/* ── Charts (lazy) ──────────────────────────── */}
      <Suspense fallback={
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartSkeleton />
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      }>
        <RechartsCharts
          donutData={stats.donutData}
          barData={stats.barData}
          condData={stats.condData}
        />
      </Suspense>

      {/* ── Status-Übersicht ───────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card p-4"
      >
        <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider mb-3">
          Status-Übersicht
        </h3>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => {
            const count = stats.statusCount[s];
            if (count === 0) return null;
            return (
              <div key={s} className="flex items-center gap-1.5">
                <StatusBadge status={s} size="md" />
                <span className="text-sm font-semibold text-waldboden">{count}</span>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
