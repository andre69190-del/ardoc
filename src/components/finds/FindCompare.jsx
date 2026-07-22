import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitCompareArrows, RotateCcw, ImageOff, X,
} from 'lucide-react';
import db from '../../db';
import { useMode } from '../../context/ModeContext';
import { useI18n } from '../../i18n/i18n';
import FundTypeIcon from '../shared/FundTypeIcon';
import StatusBadge from '../shared/StatusBadge';

/* ─── Felder für die Vergleichstabelle ───────────────── */
const COMPARE_FIELDS = [
  { key: 'inventoryNumber', labelKey: 'cmp.f.inv' },
  { key: 'findType',        labelKey: 'cmp.f.type', vocab: true },
  { key: 'material',        labelKey: 'cmp.f.material', vocab: true },
  { key: 'condition',       labelKey: 'cmp.f.condition', vocab: true },
  { key: 'status',          labelKey: 'cmp.f.status' },
  { key: 'siteName',        labelKey: 'cmp.f.site' },
  { key: 'context',         labelKey: 'cmp.f.context' },
  { key: 'findDate',        labelKey: 'cmp.f.date' },
  { key: 'finder',          labelKey: 'cmp.f.finder' },
  { key: 'lengthMm',        labelKey: 'cmp.f.length', suffix: ' mm' },
  { key: 'widthMm',         labelKey: 'cmp.f.width', suffix: ' mm' },
  { key: 'heightMm',        labelKey: 'cmp.f.height', suffix: ' mm' },
  { key: 'weightG',         labelKey: 'cmp.f.weight', suffix: ' g' },
  { key: 'color',           labelKey: 'cmp.f.color', vocab: true },
  { key: 'surface',         labelKey: 'cmp.f.surface', vocab: true },
  { key: 'interpretation',  labelKey: 'cmp.f.interp' },
  { key: 'notes',           labelKey: 'cmp.f.notes' },
];

const MAX_COMPARE = 4;
const LETTERS = ['A', 'B', 'C', 'D'];

function formatValue(val, suffix) {
  if (val == null || val === '') return '–';
  return `${val}${suffix || ''}`;
}

// Ein Feld unterscheidet sich, wenn nicht alle (nicht-leeren) Werte gleich sind.
function fieldDiffers(finds, key) {
  const vals = finds.map((f) => String(f[key] ?? '').trim());
  const nonEmpty = vals.filter((v) => v !== '');
  if (nonEmpty.length <= 1) return false;
  return new Set(vals).size > 1;
}

function Thumbnail({ find, size = 'small' }) {
  const photo = find.photos?.[0];
  const sizeClass = size === 'large' ? 'w-full h-48' : 'w-12 h-12';
  const roundClass = size === 'large' ? 'rounded-xl' : 'rounded-lg';

  if (photo?.dataUrl) {
    return (
      <img
        src={photo.dataUrl}
        alt={find.inventoryNumber}
        className={`${sizeClass} ${roundClass} object-cover`}
      />
    );
  }
  return (
    <div className={`${sizeClass} ${roundClass} bg-sand-100 flex items-center justify-center`}>
      <ImageOff size={size === 'large' ? 24 : 14} className="text-stein/30" />
    </div>
  );
}

/* ─── Auswahl-Phase: Kachel-Grid ─────────────────────── */
function SelectionGrid({ finds, selected, onToggle }) {
  const { tv } = useI18n();
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
      {finds.map((find, i) => {
        const selIdx = selected.indexOf(find.id);
        const isSelected = selIdx !== -1;
        const isDisabled = !isSelected && selected.length >= MAX_COMPARE;

        return (
          <motion.button
            key={find.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.02 }}
            onClick={() => !isDisabled && onToggle(find.id)}
            disabled={isDisabled}
            className={`
              relative card p-2.5 text-left transition-all
              ${isSelected
                ? 'ring-2 ring-terracotta shadow-card-hover'
                : isDisabled
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:shadow-card-hover cursor-pointer'
              }
            `}
          >
            {/* Auswahl-Indikator – zeigt die Spalten-Position (A/B/C/D) */}
            {isSelected && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-terracotta flex items-center justify-center z-10 text-white text-[11px] font-bold"
              >
                {LETTERS[selIdx]}
              </motion.div>
            )}

            {/* Thumbnail */}
            <Thumbnail find={find} />

            {/* Info */}
            <div className="mt-2 min-w-0">
              <div className="flex items-center gap-1">
                <FundTypeIcon type={find.findType} size={12} />
                <span className="text-[10px] text-stein/50 truncate">{tv(find.findType)}</span>
              </div>
              <p className="text-xs font-semibold text-waldboden truncate mt-0.5">
                {find.inventoryNumber}
              </p>
              {find.material && (
                <p className="text-[10px] text-stein/40 truncate">{tv(find.material)}</p>
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

/* ─── Vergleich: Feld-Modus (vertikal, N Funde) ──────── */
function FieldCompare({ finds, onReset, onRemove }) {
  const { t, tv } = useI18n();
  return (
    <div className="space-y-4">
      <ResetButton onClick={onReset} />

      {finds.map((find, idx) => (
        <motion.div
          key={find.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.08 }}
          className="card overflow-hidden"
        >
          {/* Header */}
          <div className="bg-sand-50 px-4 py-2 flex items-center gap-2 border-b border-sand-100">
            <span className="w-5 h-5 rounded-full bg-terracotta text-white text-[11px] font-bold flex items-center justify-center shrink-0">{LETTERS[idx]}</span>
            <FundTypeIcon type={find.findType} size={14} />
            <span className="text-xs font-semibold text-waldboden truncate">{find.inventoryNumber}</span>
            {finds.length > 2 && (
              <button onClick={() => onRemove(find.id)} className="ml-auto text-stein/40 hover:text-error p-1"><X size={13} /></button>
            )}
          </div>

          {/* Foto */}
          <div className="p-3">
            <Thumbnail find={find} size="large" />
          </div>

          {/* Datenfelder */}
          <div className="px-3 pb-3 space-y-1.5">
            {COMPARE_FIELDS.map(({ key, labelKey, suffix, vocab }) => {
              const val = vocab ? formatValue(tv(find[key]), '') : formatValue(find[key], suffix);
              if (val === '–') return null;
              const diff = fieldDiffers(finds, key);
              return (
                <div key={key} className={`flex justify-between gap-2 ${diff ? 'bg-bernstein-50/50 -mx-1 px-1 rounded' : ''}`}>
                  <span className="text-xs text-stein/50 shrink-0">{t(labelKey)}</span>
                  <span className={`text-xs text-right truncate ${diff ? 'font-semibold text-waldboden' : 'text-waldboden/80'}`}>
                    {key === 'status' ? <StatusBadge status={find[key]} /> : val}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/* ─── Vergleich: Labor-Modus (Side-by-Side Tabelle, N Funde) ──── */
function LabCompare({ finds, onReset, onRemove }) {
  const { t, tv } = useI18n();
  const diffKeys = useMemo(() => {
    const set = new Set();
    COMPARE_FIELDS.forEach(({ key }) => { if (fieldDiffers(finds, key)) set.add(key); });
    return set;
  }, [finds]);

  const diffCount = diffKeys.size;
  const colW = `${Math.floor(75 / finds.length)}%`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-stein/50">
          <span className="font-semibold text-bernstein">{diffCount}</span>{' '}
          {diffCount === 1 ? t('cmp.diff') : t('cmp.diffs')} {t('cmp.found')}
        </p>
        <ResetButton onClick={onReset} />
      </div>

      {/* Fotos nebeneinander */}
      <div className={`grid gap-3 ${finds.length >= 4 ? 'grid-cols-2 lg:grid-cols-4' : finds.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {finds.map((find, idx) => (
          <div key={find.id} className="card p-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-5 rounded-full bg-terracotta text-white text-[11px] font-bold flex items-center justify-center shrink-0">{LETTERS[idx]}</span>
              <FundTypeIcon type={find.findType} size={14} />
              <span className="text-xs font-semibold text-waldboden truncate">{find.inventoryNumber}</span>
              {finds.length > 2 && (
                <button onClick={() => onRemove(find.id)} className="ml-auto text-stein/40 hover:text-error p-0.5"><X size={13} /></button>
              )}
            </div>
            <Thumbnail find={find} size="large" />
          </div>
        ))}
      </div>

      {/* Vergleichstabelle */}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[480px]">
          <thead>
            <tr className="bg-sand-50 border-b border-sand-100">
              <th className="text-left px-4 py-2 text-xs font-semibold text-stein/50 uppercase tracking-wider w-1/4">
                {t('cmp.field')}
              </th>
              {finds.map((find, idx) => (
                <th key={find.id} style={{ width: colW }} className="text-left px-4 py-2 text-xs font-semibold text-stein/50 uppercase tracking-wider">
                  {LETTERS[idx]} · {find.inventoryNumber}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARE_FIELDS.map(({ key, labelKey, suffix, vocab }) => {
              const vals = finds.map((f) => vocab ? formatValue(tv(f[key]), '') : formatValue(f[key], suffix));
              if (vals.every((v) => v === '–')) return null;
              const isDiff = diffKeys.has(key);
              return (
                <tr key={key} className={`border-b border-sand-50 last:border-0 ${isDiff ? 'bg-bernstein-50/40' : ''}`}>
                  <td className="px-4 py-2 text-xs text-stein/60 font-medium">{t(labelKey)}</td>
                  {finds.map((f, idx) => (
                    <td key={f.id} className={`px-4 py-2 text-xs ${isDiff ? 'font-semibold text-waldboden' : 'text-waldboden/80'}`}>
                      {key === 'status' && f[key] ? <StatusBadge status={f[key]} /> : vals[idx]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

/* ─── Reset-Button ───────────────────────────────────── */
function ResetButton({ onClick }) {
  const { t } = useI18n();
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="btn-secondary text-xs flex items-center gap-1.5"
    >
      <RotateCcw size={13} />
      {t('cmp.newCompare')}
    </motion.button>
  );
}

/* ─── Haupt-Komponente ───────────────────────────────── */
export default function FindCompare() {
  const { isLab } = useMode();
  const { t } = useI18n();
  const finds = useLiveQuery(() =>
    db.finds.orderBy('createdAt').reverse().toArray()
  );

  const [selected, setSelected] = useState([]);
  const [comparing, setComparing] = useState(false);

  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < MAX_COMPARE
          ? [...prev, id]
          : prev
    );
  };

  const startCompare = () => {
    if (selected.length >= 2) setComparing(true);
  };

  const removeFromCompare = (id) => {
    setSelected((prev) => {
      const next = prev.filter((x) => x !== id);
      if (next.length < 2) setComparing(false);
      return next;
    });
  };

  const reset = () => {
    setSelected([]);
    setComparing(false);
  };

  // Lade-/Leer-Zustand
  if (!finds) {
    return <div className="card p-8 text-center text-stein/40">{t('cmp.loading')}</div>;
  }

  if (finds.length < 2) {
    return (
      <div className="card p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-info/10 flex items-center justify-center mx-auto mb-4">
          <GitCompareArrows size={28} className="text-info" strokeWidth={1.5} />
        </div>
        <h3 className="font-serif text-lg text-waldboden mb-1">{t('cmp.notEnough')}</h3>
        <p className="text-sm text-stein/60">
          {t('cmp.notEnoughSub')}
        </p>
      </div>
    );
  }

  // Vergleichsansicht (2–4 Funde, Reihenfolge = Auswahlreihenfolge)
  if (comparing) {
    const selectedFinds = selected.map((id) => finds.find((f) => f.id === id)).filter(Boolean);

    if (selectedFinds.length < 2) {
      reset();
      return null;
    }

    return isLab
      ? <LabCompare finds={selectedFinds} onReset={reset} onRemove={removeFromCompare} />
      : <FieldCompare finds={selectedFinds} onReset={reset} onRemove={removeFromCompare} />;
  }

  // Auswahl-Phase
  return (
    <div>
      {/* Auswahl-Hinweis */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-stein/60">
          {t('cmp.choose1')} <span className="font-semibold text-waldboden">{t('cmp.choose2')}</span> {t('cmp.choose3')}
          {selected.length > 0 && (
            <span className="ml-2 text-terracotta font-semibold">
              ({selected.length}/{MAX_COMPARE} {t('cmp.chosen')})
            </span>
          )}
        </p>
        <AnimatePresence>
          {selected.length >= 2 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileTap={{ scale: 0.95 }}
              onClick={startCompare}
              className="btn-primary text-sm flex items-center gap-2"
            >
              <GitCompareArrows size={16} />
              {t('cmp.compare')}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Auswahl zurücksetzen */}
      {selected.length > 0 && (
        <div className="mb-3">
          <button
            onClick={() => setSelected([])}
            className="text-xs text-stein/40 hover:text-stein transition-colors"
          >
            {t('cmp.resetSel')}
          </button>
        </div>
      )}

      <SelectionGrid finds={finds} selected={selected} onToggle={toggleSelect} />
    </div>
  );
}
