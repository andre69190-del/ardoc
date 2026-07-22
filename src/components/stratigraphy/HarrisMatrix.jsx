import { useMemo, useRef } from 'react';
import { AlertTriangle, Download } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * Harris-Matrix als geschichtetes SVG-Diagramm – nach den üblichen Konventionen:
 *  - Superposition (kind 'super'): senkrechter Pfeil, oben = später/höher.
 *  - Gleichzeitig / „same as" (kind 'same'): waagerechte Doppellinie, gleiche Ebene.
 *  - Unsichere Beziehung (uncertain): gestrichelt.
 *  - Transitive Reduktion: redundante (ableitbare) Linien werden weggelassen.
 *  - Widerspruch/Zyklus wird erkannt und gemeldet.
 *  - Phasen werden farblich gruppiert; Boxen sind anklickbar.
 */
const BOX_W = 80;
const BOX_H = 38;
const H_GAP = 22;     // zwischen Befunden einer Zeile
const SAME_GAP = 14;  // zwischen gleichzeitigen Befunden (enger, mit Doppellinie)
const GROUP_GAP = 34; // zwischen Gruppen einer Zeile
const V_GAP = 54;
const PAD = 18;

const PHASE_COLORS = [
  { fill: '#FBEEE9', stroke: '#C75B39' },
  { fill: '#EAF1F6', stroke: '#4A90D9' },
  { fill: '#EEF4EC', stroke: '#4A9D5B' },
  { fill: '#F6F0E2', stroke: '#D4A84B' },
  { fill: '#F0ECF6', stroke: '#8B6FB0' },
  { fill: '#F6ECEC', stroke: '#C0392B' },
];
const DEFAULT_BOX = { fill: '#FFFFFF', stroke: '#C75B39' };

// „Negativ"-Befunde (Eingriffe) werden mit gestricheltem Rahmen dargestellt.
function isCut(type) {
  return /(grube|graben|pfosten|brunnen|grab|eingriff|negativ)/i.test(type || '');
}

export default function HarrisMatrix({ contexts, relations, onSelect }) {
  const { t } = useI18n();
  const svgRef = useRef(null);

  const model = useMemo(() => {
    if (!contexts.length) return null;
    const ids = contexts.map((c) => c.id);
    const idSet = new Set(ids);
    const superE = relations.filter((r) => (r.kind || 'super') === 'super' && idSet.has(r.upperId) && idSet.has(r.lowerId));
    const sameE = relations.filter((r) => r.kind === 'same' && idSet.has(r.upperId) && idSet.has(r.lowerId));

    // ── Union-Find für „gleichzeitig" (same-as) ──
    const parent = {};
    ids.forEach((id) => (parent[id] = id));
    const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; };
    sameE.forEach((r) => union(r.upperId, r.lowerId));

    // Gruppen (Repräsentant -> Mitglieder, in Eingabereihenfolge)
    const members = {};
    contexts.forEach((c) => { const g = find(c.id); (members[g] = members[g] || []).push(c); });

    // ── Gruppen-Graph aus Superpositionen ──
    const gEdges = new Map(); // "gu>gl" -> { gu, gl, uncertain }
    superE.forEach((r) => {
      const gu = find(r.upperId), gl = find(r.lowerId);
      if (gu === gl) return; // innerhalb derselben Gleichzeitigkeits-Gruppe ignorieren
      const key = gu + '>' + gl;
      const prev = gEdges.get(key);
      gEdges.set(key, { gu, gl, uncertain: prev ? prev.uncertain && !!r.uncertain : !!r.uncertain });
    });
    const groupEdges = [...gEdges.values()];
    const groupIds = Object.keys(members);

    // ── Zyklus-/Widerspruchsprüfung (DFS auf Gruppen-Graph) ──
    const adj = {};
    groupIds.forEach((g) => (adj[g] = []));
    groupEdges.forEach((e) => adj[e.gu].push(e.gl));
    let hasCycle = false;
    const color = {}; // 0=weiß,1=grau,2=schwarz
    const dfs = (u) => {
      color[u] = 1;
      for (const v of adj[u]) {
        if (color[v] === 1) { hasCycle = true; return; }
        if (!color[v]) dfs(v);
      }
      color[u] = 2;
    };
    groupIds.forEach((g) => { if (!color[g]) dfs(g); });

    // ── Ebenen per längstem Pfad (Relaxation, gegen Zyklen begrenzt) ──
    const level = {};
    groupIds.forEach((g) => (level[g] = 0));
    for (let i = 0; i < groupIds.length + 1; i++) {
      let changed = false;
      for (const e of groupEdges) {
        if (level[e.gl] < level[e.gu] + 1) { level[e.gl] = level[e.gu] + 1; changed = true; }
      }
      if (!changed) break;
    }

    // ── Transitive Reduktion (nur für die Darstellung) ──
    // Erreichbarkeit (≥1 Kante) je Gruppe berechnen.
    const reach = {};
    groupIds.forEach((g) => (reach[g] = new Set()));
    const computeReach = (start) => {
      const seen = new Set();
      const stack = [...adj[start]];
      while (stack.length) {
        const n = stack.pop();
        if (seen.has(n)) continue;
        seen.add(n);
        adj[n].forEach((m) => stack.push(m));
      }
      return seen;
    };
    if (!hasCycle) groupIds.forEach((g) => (reach[g] = computeReach(g)));
    const isRedundant = (e) => {
      if (hasCycle) return false; // bei Zyklus nichts ausblenden
      // redundant, wenn ein direkter Nachfolger m (≠ gl) von gu das Ziel gl erreicht
      return adj[e.gu].some((m) => m !== e.gl && reach[m] && reach[m].has(e.gl));
    };
    const drawnEdges = groupEdges.filter((e) => !isRedundant(e));

    // ── Layout: Gruppen je Ebene anordnen ──
    const byLevel = {};
    groupIds.forEach((g) => { const l = level[g]; (byLevel[l] = byLevel[l] || []).push(g); });
    const levels = Object.keys(byLevel).map(Number).sort((a, b) => a - b);

    const groupWidth = (g) => {
      const n = members[g].length;
      return n * BOX_W + (n - 1) * SAME_GAP;
    };
    const rowWidth = (gs) => gs.reduce((w, g) => w + groupWidth(g), 0) + (gs.length - 1) * GROUP_GAP;
    const width = Math.max(200, PAD * 2 + Math.max(...levels.map((l) => rowWidth(byLevel[l]))));

    const pos = {}; // ctxId -> {x,y}
    const groupBox = {}; // g -> {x,y,w} (Hülle der Gruppe)
    levels.forEach((l, li) => {
      const gs = byLevel[l];
      let x = (width - rowWidth(gs)) / 2 + PAD - PAD; // zentriert
      // start zentriert
      x = (width - rowWidth(gs)) / 2;
      const y = PAD + li * (BOX_H + V_GAP);
      gs.forEach((g) => {
        const gw = groupWidth(g);
        groupBox[g] = { x, y, w: gw };
        members[g].forEach((c, mi) => {
          pos[c.id] = { x: x + mi * (BOX_W + SAME_GAP), y };
        });
        x += gw + GROUP_GAP;
      });
    });
    const height = PAD * 2 + levels.length * BOX_H + (levels.length - 1) * V_GAP;

    // Phasen-Farben
    const phases = [...new Set(contexts.map((c) => (c.phase || '').trim()).filter(Boolean))];
    const phaseColor = (ph) => {
      if (!ph) return DEFAULT_BOX;
      const i = phases.indexOf(ph);
      return PHASE_COLORS[i % PHASE_COLORS.length];
    };

    // Beziehungslose Befunde (weder über/unter noch gleichzeitig) – Hinweis,
    // ob eine Verbindung vergessen wurde (wie in HMC „units with missing relations").
    const connected = new Set();
    superE.forEach((r) => { connected.add(r.upperId); connected.add(r.lowerId); });
    sameE.forEach((r) => { connected.add(r.upperId); connected.add(r.lowerId); });
    const floating = contexts.length > 1 ? contexts.filter((c) => !connected.has(c.id)) : [];

    return { pos, groupBox, members, drawnEdges, sameE, find, levels, width, height: Math.max(height, 80), hasCycle, phases, phaseColor, floating };
  }, [contexts, relations]);

  const exportPng = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const svg64 = btoa(unescape(encodeURIComponent(xml)));
    const scale = 2;
    const w = model.width, h = model.height;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = w * scale; canvas.height = h * scale;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'ARDOC_Harris-Matrix.png';
      a.click();
    };
    img.src = 'data:image/svg+xml;base64,' + svg64;
  };

  const exportSvg = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([xml], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ARDOC_Harris-Matrix.svg';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  if (!model) return null;

  return (
    <div>
      {model.hasCycle && (
        <div className="flex items-start gap-2 rounded-lg bg-error/10 border border-error/20 px-3 py-2 mb-3">
          <AlertTriangle size={15} className="text-error shrink-0 mt-0.5" />
          <p className="text-xs text-error leading-relaxed">{t('strat.cycleWarn')}</p>
        </div>
      )}
      {model.floating.length > 0 && (
        <div className="flex items-start gap-2 rounded-lg bg-bernstein/10 border border-bernstein/20 px-3 py-2 mb-3">
          <AlertTriangle size={15} className="text-bernstein shrink-0 mt-0.5" />
          <p className="text-xs text-bernstein leading-relaxed">
            {t('strat.floatingHint')} {model.floating.map((c) => c.number || c.type).join(', ')}
          </p>
        </div>
      )}

      <div className="overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${model.width} ${model.height}`}
          width={model.width}
          height={model.height}
          className="mx-auto"
          style={{ maxWidth: '100%', height: 'auto' }}
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#8B8680" />
            </marker>
          </defs>

          {/* Superpositions-Kanten (Pfeile, gestrichelt = unsicher) */}
          {model.drawnEdges.map((e, i) => {
            const a = model.groupBox[e.gu], b = model.groupBox[e.gl];
            if (!a || !b) return null;
            const x1 = a.x + a.w / 2, y1 = a.y + BOX_H;
            const x2 = b.x + b.w / 2, y2 = b.y;
            return (
              <line key={'s' + i} x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="#A29C96" strokeWidth="1.5"
                strokeDasharray={e.uncertain ? '5 4' : undefined}
                markerEnd="url(#arrow)" />
            );
          })}

          {/* Gleichzeitig: waagerechte Doppellinie zwischen Mitgliedern einer Gruppe */}
          {Object.values(model.members).filter((m) => m.length > 1).map((m, gi) => {
            const lines = [];
            for (let k = 0; k < m.length - 1; k++) {
              const p = model.pos[m[k].id], q = model.pos[m[k + 1].id];
              if (!p || !q) continue;
              const yMid = p.y + BOX_H / 2;
              const x1 = p.x + BOX_W, x2 = q.x;
              lines.push(
                <g key={`sm-${gi}-${k}`}>
                  <line x1={x1} y1={yMid - 2} x2={x2} y2={yMid - 2} stroke="#8B8680" strokeWidth="1.3" />
                  <line x1={x1} y1={yMid + 2} x2={x2} y2={yMid + 2} stroke="#8B8680" strokeWidth="1.3" />
                </g>
              );
            }
            return lines;
          })}

          {/* Befund-Boxen (anklickbar, Phasen-Farbe) */}
          {contexts.map((c) => {
            const p = model.pos[c.id];
            if (!p) return null;
            const col = model.phaseColor((c.phase || '').trim());
            return (
              <g key={c.id} onClick={() => onSelect && onSelect(c)} style={{ cursor: onSelect ? 'pointer' : 'default' }}>
                <title>{[c.number, c.type, c.phase ? 'Phase ' + c.phase : ''].filter(Boolean).join(' · ')}</title>
                <rect x={p.x} y={p.y} width={BOX_W} height={BOX_H} rx="6"
                  fill={col.fill} stroke={col.stroke} strokeWidth="1.5"
                  strokeDasharray={isCut(c.type) ? '4 3' : undefined} />
                <text x={p.x + BOX_W / 2} y={p.y + BOX_H / 2 + 4}
                  textAnchor="middle" fontSize="12" fontWeight="600" fill="#3D2B1F">
                  {(c.number || '—').slice(0, 10)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legende + Export */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-[11px] text-stein/60">
        <span className="inline-flex items-center gap-1.5"><svg width="22" height="10"><line x1="2" y1="5" x2="20" y2="5" stroke="#A29C96" strokeWidth="1.5" markerEnd="url(#arrow)"/></svg>{t('strat.legend.super')}</span>
        <span className="inline-flex items-center gap-1.5"><svg width="22" height="10"><line x1="2" y1="3" x2="20" y2="3" stroke="#8B8680" strokeWidth="1.3"/><line x1="2" y1="7" x2="20" y2="7" stroke="#8B8680" strokeWidth="1.3"/></svg>{t('strat.legend.same')}</span>
        <span className="inline-flex items-center gap-1.5"><svg width="22" height="10"><line x1="2" y1="5" x2="20" y2="5" stroke="#A29C96" strokeWidth="1.5" strokeDasharray="4 3"/></svg>{t('strat.legend.uncertain')}</span>
        {model.phases.length > 0 && model.phases.map((ph) => {
          const col = model.phaseColor(ph);
          return (
            <span key={ph} className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm border" style={{ background: col.fill, borderColor: col.stroke }} />
              {t('strat.phase')} {ph}
            </span>
          );
        })}
        <span className="ml-auto inline-flex items-center gap-3">
          <button onClick={exportPng} className="inline-flex items-center gap-1 text-terracotta hover:text-terracotta-700 font-medium">
            <Download size={13} /> {t('strat.exportPng')}
          </button>
          <button onClick={exportSvg} className="inline-flex items-center gap-1 text-terracotta hover:text-terracotta-700 font-medium">
            <Download size={13} /> {t('strat.exportSvg')}
          </button>
        </span>
      </div>
    </div>
  );
}
