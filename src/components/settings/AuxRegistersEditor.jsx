import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AUX_DEFS, getAux, setAux } from '../../lib/auxRegisters';
import { useI18n } from '../../i18n/i18n';

/**
 * Editor für die projektweiten Zusatz-Verzeichnisse (Geräte-/Plan-/
 * Restaurierungsliste). Speichert direkt in localStorage; die Listen landen
 * beim Verzeichnis-Export automatisch im ZIP.
 */
function ListEditor({ name }) {
  const def = AUX_DEFS[name];
  const [rows, setRows] = useState(() => getAux(name));

  const persist = (next) => { setRows(next); setAux(name, next); };
  const add = () => persist([...rows, Object.fromEntries(def.keys.map((k) => [k, '']))]);
  const update = (i, k, v) => persist(rows.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)));
  const remove = (i) => persist(rows.filter((_, idx) => idx !== i));

  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-waldboden">{def.title}</h4>
        <button onClick={add} className="inline-flex items-center gap-1 text-xs text-terracotta hover:text-terracotta-700 font-medium">
          <Plus size={14} /> Zeile
        </button>
      </div>
      {rows.length === 0 ? (
        <p className="text-xs text-stein/50">Noch keine Einträge.</p>
      ) : (
        <div className="space-y-2">
          {rows.map((r, i) => (
            <div key={i} className="flex flex-wrap gap-1.5 items-start">
              {def.keys.map((k, ci) => (
                <input
                  key={k}
                  value={r[k] ?? ''}
                  onChange={(e) => update(i, k, e.target.value)}
                  placeholder={def.cols[ci]}
                  className="input text-xs flex-1 min-w-[100px] py-1.5"
                />
              ))}
              <button onClick={() => remove(i)} title="Zeile löschen"
                className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-stein/50 hover:text-error hover:bg-error/10 transition-colors">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AuxRegistersEditor() {
  const { t } = useI18n();
  return (
    <div>
      <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider mb-3">
        {t('aux.title')}
      </h3>
      <p className="text-xs text-stein/55 mb-4 leading-relaxed">
        {t('aux.sub')}
      </p>
      <ListEditor name="geraete" />
      <ListEditor name="plaene" />
      <ListEditor name="restaurierung" />
    </div>
  );
}
