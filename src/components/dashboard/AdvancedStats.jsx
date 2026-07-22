import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { TrendingUp, Sparkles, Grid3x3, Gauge } from 'lucide-react';
import db from '../../db';
import { useI18n } from '../../i18n/i18n';

const COLORS = ['#C75B39', '#D4A843', '#5B8C5A', '#5B7B8C', '#8B6C5C', '#A89180', '#7F3923'];

function Card({ title, icon: Icon, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="card p-5"
    >
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-lg bg-terracotta/10 flex items-center justify-center">
          <Icon size={16} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <h3 className="font-serif text-base text-waldboden">{title}</h3>
      </div>
      {children}
    </motion.div>
  );
}

function Tip({ active, payload, label }) {
  const { tv } = useI18n();
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-waldboden text-kalkstein text-xs px-3 py-2 rounded-lg shadow-lg">
      {label && <p className="font-semibold mb-0.5">{tv(label)}</p>}
      {payload.map((p, i) => (
        <p key={i}>{tv(p.name)}: <span className="font-semibold">{p.value}</span></p>
      ))}
    </div>
  );
}

function monthKey(d) {
  const dt = new Date(d);
  if (isNaN(dt)) return null;
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

export default function AdvancedStats() {
  const finds = useLiveQuery(() => db.finds.toArray(), [], []);
  const { t, tv, lang } = useI18n();

  const stats = useMemo(() => {
    const list = finds || [];
    const n = list.length;
    if (n === 0) return null;

    const count = (key) => {
      const m = {};
      for (const f of list) { const v = f[key]; if (v) m[v] = (m[v] || 0) + 1; }
      return m;
    };
    const top = (m) => Object.entries(m).sort((a, b) => b[1] - a[1])[0];

    const types = count('findType');
    const materials = count('material');
    const epochs = count('epoch');

    // Zeitverlauf (kumuliert pro Monat)
    const byMonth = {};
    for (const f of list) {
      const k = monthKey(f.findDate || f.createdAt);
      if (k) byMonth[k] = (byMonth[k] || 0) + 1;
    }
    const months = Object.keys(byMonth).sort();
    let cum = 0;
    const timeline = months.map((m) => { cum += byMonth[m]; return { month: m, Funde: byMonth[m], Kumuliert: cum }; });

    // Kreuzanalyse: Top-Fundtypen, gestapelt nach Top-Materialien
    const topTypes = Object.entries(types).sort((a, b) => b[1] - a[1]).slice(0, 5).map((x) => x[0]);
    const topMats = Object.entries(materials).sort((a, b) => b[1] - a[1]).slice(0, 4).map((x) => x[0]);
    const cross = topTypes.map((t) => {
      const row = { type: t };
      for (const mat of topMats) row[mat] = 0;
      let other = 0;
      for (const f of list) {
        if (f.findType !== t) continue;
        if (f.material && topMats.includes(f.material)) row[f.material]++;
        else other++;
      }
      if (other > 0) row['Sonstige'] = other;
      return row;
    });
    const crossKeys = [...topMats, ...(cross.some((r) => r['Sonstige']) ? ['Sonstige'] : [])];

    // Kennzahlen
    const withGps = list.filter((f) => f.latitude != null && f.longitude != null).length;
    const published = list.filter((f) => f.isPublic).length;
    const weights = list.map((f) => f.weightG).filter((x) => x != null && !isNaN(x));
    const avgWeight = weights.length ? Math.round(weights.reduce((a, b) => a + b, 0) / weights.length) : null;
    const dates = list.map((f) => f.findDate).filter(Boolean).sort();

    // Automatische Muster-Hinweise (Heuristik)
    const insights = [];
    const en = lang === 'en';
    const tType = top(types), tMat = top(materials), tEp = top(epochs);
    if (tType) insights.push(en
      ? `Most frequent find type: ${tv(tType[0])} (${Math.round(tType[1] / n * 100)}%).`
      : `Häufigster Fundtyp: ${tv(tType[0])} (${Math.round(tType[1] / n * 100)} %).`);
    if (tMat) insights.push(en
      ? `Dominant material: ${tv(tMat[0])} (${tMat[1]} of ${n} finds).`
      : `Dominantes Material: ${tv(tMat[0])} (${tMat[1]} von ${n} Funden).`);
    if (tEp) insights.push(en
      ? `Most strongly represented epoch: ${tv(tEp[0])}.`
      : `Am stärksten vertretene Epoche: ${tv(tEp[0])}.`);
    // Material-Schwerpunkt im häufigsten Typ
    if (tType) {
      const matInType = {};
      for (const f of list) if (f.findType === tType[0] && f.material) matInType[f.material] = (matInType[f.material] || 0) + 1;
      const tm = top(matInType);
      if (tm) insights.push(en
        ? `Within “${tv(tType[0])}”, the material ${tv(tm[0])} predominates.`
        : `Bei „${tv(tType[0])}" überwiegt das Material ${tv(tm[0])}.`);
    }
    insights.push(en
      ? `${Math.round(withGps / n * 100)}% of finds are geographically located.`
      : `${Math.round(withGps / n * 100)} % der Funde sind geografisch verortet.`);
    if (dates.length > 1) insights.push(en
      ? `Find dates range from ${dates[0]} to ${dates[dates.length - 1]}.`
      : `Funddaten reichen von ${dates[0]} bis ${dates[dates.length - 1]}.`);

    return { n, timeline, cross, crossKeys, withGps, published, avgWeight, insights };
  }, [finds, lang, tv]);

  if (!stats) {
    return (
      <p className="text-center text-sm text-stein/50 py-8">
        {t('stats.empty')}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {/* Kennzahlen */}
      <Card title={t('stats.kpi')} icon={Gauge}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            [t('stats.total'), stats.n],
            [t('stats.gps'), stats.withGps],
            [t('stats.published'), stats.published],
            [t('stats.avgWeight'), stats.avgWeight != null ? `${stats.avgWeight} g` : '–'],
          ].map(([label, val]) => (
            <div key={label} className="bg-sand-50/60 rounded-xl p-3 text-center">
              <p className="text-xl font-serif text-waldboden">{val}</p>
              <p className="text-[11px] text-stein/55">{label}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Zeitverlauf */}
      <Card title={t('stats.timeline')} icon={TrendingUp}>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={stats.timeline} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="cum" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#C75B39" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#C75B39" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#EDE6DC" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8B8680' }} />
            <YAxis tick={{ fontSize: 11, fill: '#8B8680' }} allowDecimals={false} />
            <Tooltip content={<Tip />} />
            <Area type="monotone" dataKey="Kumuliert" name={t('stats.s.cum')} stroke="#C75B39" strokeWidth={2} fill="url(#cum)" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Kreuzanalyse Material × Fundtyp */}
      <Card title={t('stats.matByType')} icon={Grid3x3}>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={stats.cross} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#EDE6DC" />
            <XAxis dataKey="type" tickFormatter={tv} tick={{ fontSize: 11, fill: '#8B8680' }} />
            <YAxis tick={{ fontSize: 11, fill: '#8B8680' }} allowDecimals={false} />
            <Tooltip content={<Tip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} formatter={(v) => tv(v)} />
            {stats.crossKeys.map((k, i) => (
              <Bar key={k} dataKey={k} stackId="a" fill={COLORS[i % COLORS.length]} radius={i === stats.crossKeys.length - 1 ? [4, 4, 0, 0] : 0} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Automatische Muster-Hinweise */}
      <Card title={t('stats.patterns')} icon={Sparkles}>
        <ul className="space-y-2">
          {stats.insights.map((t, i) => (
            <li key={i} className="flex gap-2 text-sm text-stein/75">
              <span className="w-1.5 h-1.5 rounded-full bg-terracotta/50 mt-1.5 shrink-0" />
              {t}
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-stein/40 mt-3">
          {t('stats.patternsNote')}
        </p>
      </Card>
    </div>
  );
}
