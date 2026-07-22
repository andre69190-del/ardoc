import { motion } from 'framer-motion';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

/* ─── Custom Tooltip ─────────────────────────────────── */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-waldboden text-kalkstein text-xs px-3 py-2 rounded-lg shadow-elevated">
      {label && <p className="font-semibold mb-0.5">{label}</p>}
      {payload.map((p, i) => (
        <p key={i}>
          <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: p.fill || p.color }} />
          {p.name}: <span className="font-semibold">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

/* ─── Custom Legend (Donut) ───────────────────────────── */
function DonutLegend({ payload }) {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center mt-2">
      {payload?.map((entry, i) => (
        <span key={i} className="text-xs text-stein/60 flex items-center gap-1">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: entry.color }} />
          {entry.value}
        </span>
      ))}
    </div>
  );
}

/* ─── Chart Wrapper ──────────────────────────────────── */
function ChartCard({ title, children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card p-5 ${className}`}
    >
      <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider mb-4">{title}</h3>
      {children}
    </motion.div>
  );
}

/* ─── Alle Charts (default export für lazy) ──────────── */
export default function DashboardCharts({ donutData, barData, condData }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Donut: Fundtyp-Verteilung */}
      <ChartCard title="Fundtyp-Verteilung">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={donutData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
              strokeWidth={0}
            >
              {donutData.map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={<DonutLegend />} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Erhaltungszustand Horizontal-Bar */}
      <ChartCard title="Erhaltungszustand">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={condData} layout="vertical" margin={{ left: 10, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E8E2DA" horizontal={false} />
            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#8B8680' }} />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fontSize: 11, fill: '#8B8680' }}
              width={110}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" name="Funde" radius={[0, 6, 6, 0]} barSize={20}>
              {condData.map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Balkendiagramm: Funde pro Tag (volle Breite) */}
      <ChartCard title="Funde pro Tag (letzte 14 Tage)" className="lg:col-span-2">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData} margin={{ left: -10, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E8E2DA" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: '#8B8680' }}
              tickLine={false}
              axisLine={{ stroke: '#E8E2DA' }}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: '#8B8680' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="Funde"
              fill="#C75B39"
              radius={[4, 4, 0, 0]}
              barSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
