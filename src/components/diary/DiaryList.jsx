import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusCircle, BookOpen, ChevronRight, Trash2, Pencil } from 'lucide-react';
import db from '../../db';
import { deleteDiaryEntry } from '../../lib/syncService';
import { WEATHER_OPTIONS } from '../../utils/constants';
import { useToast } from '../../context/ToastContext';
import { useI18n } from '../../i18n/i18n';
import DiaryForm from './DiaryForm';

const weatherMap = Object.fromEntries(WEATHER_OPTIONS.map((w) => [w.value, w]));

const MOOD_LABELS = {
  '😤': 'Frustriert',
  '😕': 'Nicht so gut',
  '😐': 'Geht so',
  '🙂': 'Gut',
  '😊': 'Sehr gut',
  '🤩': 'Fantastisch',
};

function formatDate(iso, lang) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'de-DE', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Chronologische Liste aller Tagebuch-Einträge.
 *
 * @param {Function} onNewEntry – Callback um zum Formular zu wechseln
 */
export default function DiaryList({ onNewEntry }) {
  const entries = useLiveQuery(() =>
    db.diaryEntries.orderBy('date').reverse().toArray()
  );

  const { success, error: showError } = useToast();
  const { t, tv, lang } = useI18n();

  const [expandedId, setExpandedId] = useState(null);
  const [editingEntry, setEditingEntry] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const handleDelete = async (id) => {
    try {
      const entryToDelete = entries?.find((e) => e.id === id);
      await db.diaryEntries.delete(id);
      deleteDiaryEntry(id, entryToDelete?._supabaseId);
      success(t('t.diary.deleted'));
      setDeleteId(null);
      if (expandedId === id) setExpandedId(null);
    } catch {
      showError(t('toast.deleteErr'));
    }
  };

  // Edit-Modus
  if (editingEntry) {
    return (
      <div>
        <h3 className="text-sm font-semibold text-waldboden mb-3">{t('diary.editTitle')}</h3>
        <DiaryForm
          existingEntry={editingEntry}
          onSaved={() => setEditingEntry(null)}
          onCancel={() => setEditingEntry(null)}
        />
      </div>
    );
  }

  // Ladezustand
  if (!entries) {
    return (
      <div className="card p-8 text-center text-stein/40">
        {t('diary.loading')}
      </div>
    );
  }

  // Empty State
  if (entries.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-8 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-info/10 flex items-center justify-center mx-auto mb-4">
          <BookOpen size={28} className="text-info" strokeWidth={1.5} />
        </div>
        <h3 className="font-serif text-lg text-waldboden mb-1">
          {t('diary.noEntries')}
        </h3>
        <p className="text-sm text-stein/60 mb-4">
          {t('diary.noEntriesSub')}
        </p>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={onNewEntry}
          className="btn-primary inline-flex items-center gap-2"
        >
          <PlusCircle size={16} />
          {t('diary.newEntry')}
        </motion.button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-2">
      {entries.map((entry, i) => {
        const weather = weatherMap[entry.weather];
        const isExpanded = expandedId === entry.id;

        return (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="card overflow-hidden"
          >
            {/* Kompakte Vorschau */}
            <button
              onClick={() => setExpandedId(isExpanded ? null : entry.id)}
              className="w-full p-4 flex items-center gap-3 text-left hover:bg-sand-50/50 transition-colors"
            >
              {/* Datum-Spalte */}
              <div className="w-12 text-center shrink-0">
                <div className="text-2xl font-serif text-waldboden leading-none">
                  {new Date(entry.date + 'T00:00:00').getDate()}
                </div>
                <div className="text-[10px] text-stein/50 uppercase font-semibold mt-0.5">
                  {new Date(entry.date + 'T00:00:00').toLocaleDateString(lang === 'en' ? 'en-GB' : 'de-DE', { month: 'short' })}
                </div>
              </div>

              {/* Wetter & Stimmung */}
              <div className="flex items-center gap-1.5 shrink-0">
                {weather && (
                  <span className="text-lg" title={tv(weather.label)}>{weather.emoji}</span>
                )}
                {entry.mood && (
                  <span className="text-lg" title={tv(MOOD_LABELS[entry.mood] || '')}>{entry.mood}</span>
                )}
              </div>

              {/* Vorschau-Text */}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-waldboden truncate">
                  {entry.activities || entry.problems || t('diary.noText')}
                </p>
                {entry.workArea && (
                  <p className="text-xs text-stein/40 truncate mt-0.5">
                    {entry.workArea}
                  </p>
                )}
              </div>

              {/* Chevron */}
              <motion.div
                animate={{ rotate: isExpanded ? 90 : 0 }}
                transition={{ duration: 0.2 }}
                className="shrink-0"
              >
                <ChevronRight size={16} className="text-stein/30" />
              </motion.div>
            </button>

            {/* Erweiterte Ansicht */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 pt-1 border-t border-sand-100 space-y-3">
                    {/* Datum */}
                    <p className="text-xs text-stein/50">{formatDate(entry.date, lang)}</p>

                    {/* Wetter */}
                    {weather && (
                      <div>
                        <span className="text-xs font-semibold text-stein/50 uppercase tracking-wider">{t('diary.weather')}</span>
                        <p className="text-sm text-waldboden mt-0.5">
                          {weather.emoji} {tv(weather.label)}
                        </p>
                      </div>
                    )}

                    {/* Team */}
                    {entry.teamMembers && (
                      <div>
                        <span className="text-xs font-semibold text-stein/50 uppercase tracking-wider">{t('diary.team')}</span>
                        <p className="text-sm text-waldboden mt-0.5">{entry.teamMembers}</p>
                      </div>
                    )}

                    {/* Arbeitsbereich */}
                    {entry.workArea && (
                      <div>
                        <span className="text-xs font-semibold text-stein/50 uppercase tracking-wider">{t('diary.workArea')}</span>
                        <p className="text-sm text-waldboden mt-0.5">{entry.workArea}</p>
                      </div>
                    )}

                    {/* Aktivitäten */}
                    {entry.activities && (
                      <div>
                        <span className="text-xs font-semibold text-stein/50 uppercase tracking-wider">{t('diary.activities')}</span>
                        <p className="text-sm text-waldboden mt-0.5 whitespace-pre-wrap">{entry.activities}</p>
                      </div>
                    )}

                    {/* Probleme */}
                    {entry.problems && (
                      <div>
                        <span className="text-xs font-semibold text-stein/50 uppercase tracking-wider">{t('diary.problems')}</span>
                        <p className="text-sm text-waldboden mt-0.5 whitespace-pre-wrap">{entry.problems}</p>
                      </div>
                    )}

                    {/* Stimmung */}
                    {entry.mood && (
                      <div>
                        <span className="text-xs font-semibold text-stein/50 uppercase tracking-wider">{t('diary.mood')}</span>
                        <p className="text-sm text-waldboden mt-0.5">
                          {entry.mood} {tv(MOOD_LABELS[entry.mood] || '')}
                        </p>
                      </div>
                    )}

                    {/* Aktionen */}
                    <div className="flex items-center gap-2 pt-2">
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setEditingEntry(entry)}
                        className="btn-secondary text-xs flex items-center gap-1.5 py-1.5 px-3"
                      >
                        <Pencil size={13} />
                        {t('diary.edit')}
                      </motion.button>
                      {deleteId === entry.id ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-error">{t('diary.reallyDelete')}</span>
                          <button
                            onClick={() => handleDelete(entry.id)}
                            className="text-xs font-semibold text-error hover:text-error-700"
                          >
                            {t('diary.yes')}
                          </button>
                          <button
                            onClick={() => setDeleteId(null)}
                            className="text-xs text-stein/50 hover:text-waldboden"
                          >
                            {t('diary.no')}
                          </button>
                        </div>
                      ) : (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setDeleteId(entry.id)}
                          className="text-xs text-stein/40 hover:text-error flex items-center gap-1 py-1.5 px-2"
                        >
                          <Trash2 size={13} />
                          {t('diary.delete')}
                        </motion.button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
