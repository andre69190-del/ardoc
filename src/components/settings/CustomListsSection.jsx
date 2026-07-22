import { useState } from 'react';
import { motion } from 'framer-motion';
import { ListPlus, Plus, Trash2, Lock } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';
import { FIND_TYPES, FIND_CATEGORIES, MATERIALS, CONDITIONS } from '../../utils/constants';
import {
  CUSTOM_CATEGORIES, getCustomEntries, addCustomEntry, removeCustomEntry,
} from '../../utils/customLists';

// Standardlisten je Kategorie (für Anzeige + Mapping-Ziel). Werte, die an
// Normen/Technik gebunden sind, sind hier bewusst NICHT erweiterbar.
const CONTEXT_TYPES = ['Schicht', 'Grube', 'Mauer', 'Graben', 'Verfüllung', 'Planum', 'Pfostenloch', 'Sonstiges'];
const STD = {
  findType: FIND_TYPES,
  findCategory: FIND_CATEGORIES,
  material: [...new Set(Object.values(MATERIALS || {}).flat())],
  contextType: CONTEXT_TYPES,
  condition: CONDITIONS,
  sampleType: [],
  datingMethod: [],
};

export default function CustomListsSection() {
  const { t, tv } = useI18n();
  const [cat, setCat] = useState(CUSTOM_CATEGORIES[0].key);
  const [val, setVal] = useState('');
  const [mapped, setMapped] = useState('');
  const [, force] = useState(0);

  const entries = getCustomEntries(cat);
  const std = STD[cat] || [];

  const add = () => {
    if (!val.trim()) return;
    addCustomEntry(cat, val.trim(), mapped);
    setVal(''); setMapped('');
    force((n) => n + 1);
  };
  const remove = (v) => { removeCustomEntry(cat, v); force((n) => n + 1); };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center shrink-0">
          <ListPlus size={20} className="text-info" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="font-serif text-base text-waldboden leading-tight">{t('cl.title')}</h3>
          <p className="text-xs text-stein/60">{t('cl.desc')}</p>
        </div>
      </div>

      {/* Kategorie wählen */}
      <div className="mt-3">
        <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-1.5">{t('cl.category')}</label>
        <select value={cat} onChange={(e) => { setCat(e.target.value); setMapped(''); }} className="input w-full">
          {CUSTOM_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{t(c.label)}</option>)}
        </select>
      </div>

      {/* Standardwerte (read-only) */}
      {std.length > 0 && (
        <div className="mt-3">
          <p className="text-[11px] text-stein/50 mb-1 flex items-center gap-1"><Lock size={11} /> {t('cl.standard')}</p>
          <div className="flex flex-wrap gap-1.5">
            {std.map((s) => (
              <span key={s} className="text-[11px] px-2 py-0.5 rounded-full bg-sand-light text-stein/70">{tv(s)}</span>
            ))}
          </div>
        </div>
      )}

      {/* Eigene Werte */}
      <div className="mt-3">
        <p className="text-[11px] text-stein/50 mb-1">{t('cl.own')} ({entries.length})</p>
        {entries.length === 0 ? (
          <p className="text-[11px] text-stein/40">{t('cl.ownEmpty')}</p>
        ) : (
          <ul className="space-y-1.5">
            {entries.map((e) => (
              <li key={e.value} className="flex items-center gap-2 text-sm">
                <span className="font-medium text-waldboden">{e.value}</span>
                <span className="text-[10px] font-semibold text-bernstein bg-bernstein/10 px-1.5 py-0.5 rounded-full">{t('cl.ownTag')}</span>
                {e.mapped && <span className="text-[11px] text-stein/50">→ {tv(e.mapped)}</span>}
                <button onClick={() => remove(e.value)} className="ml-auto text-error/50 hover:text-error p-1"><Trash2 size={13} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Hinzufügen */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-end">
        <div>
          <label className="block text-[11px] text-stein/50 mb-1">{t('cl.newValue')}</label>
          <input value={val} onChange={(e) => setVal(e.target.value)} className="input" placeholder={t('cl.newValuePh')} />
        </div>
        <div>
          <label className="block text-[11px] text-stein/50 mb-1">{t('cl.mapTo')}</label>
          {std.length > 0 ? (
            <select value={mapped} onChange={(e) => setMapped(e.target.value)} className="input">
              <option value="">{t('cl.mapNone')}</option>
              {std.map((s) => <option key={s} value={s}>{tv(s)}</option>)}
            </select>
          ) : (
            <input value={mapped} onChange={(e) => setMapped(e.target.value)} className="input" placeholder={t('cl.mapNone')} />
          )}
        </div>
        <button onClick={add} disabled={!val.trim()} className="btn-secondary disabled:opacity-50 flex items-center gap-1.5">
          <Plus size={15} /> {t('cl.add')}
        </button>
      </div>
      <p className="text-[11px] text-stein/45 mt-2 leading-relaxed">{t('cl.note')}</p>
    </motion.div>
  );
}
