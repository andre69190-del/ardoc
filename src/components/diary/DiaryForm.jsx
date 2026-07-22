import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, X } from 'lucide-react';
import db from '../../db';
import { WEATHER_OPTIONS } from '../../utils/constants';
import { pushDiaryEntry, updateDiaryEntry } from '../../lib/syncService';
import { useToast } from '../../context/ToastContext';
import { useI18n } from '../../i18n/i18n';
import SpeechButton from '../shared/SpeechButton';

const MOODS = [
  { emoji: '😤', label: 'Frustriert' },
  { emoji: '😕', label: 'Nicht so gut' },
  { emoji: '😐', label: 'Geht so' },
  { emoji: '🙂', label: 'Gut' },
  { emoji: '😊', label: 'Sehr gut' },
  { emoji: '🤩', label: 'Fantastisch' },
];

/**
 * Formular für einen Tagebuch-Eintrag.
 *
 * @param {Object}   existingEntry – Vorhandener Eintrag zum Bearbeiten (optional)
 * @param {Function} onSaved       – Callback nach erfolgreichem Speichern
 * @param {Function} onCancel      – Callback zum Abbrechen (optional)
 */
export default function DiaryForm({ existingEntry, onSaved, onCancel }) {
  const { success, error: showError } = useToast();
  const { t, tv } = useI18n();

  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    date: today,
    weather: '',
    teamMembers: '',
    workArea: '',
    activities: '',
    problems: '',
    mood: '',
  });

  // Bestehenden Eintrag laden
  useEffect(() => {
    if (existingEntry) {
      setForm({
        date: existingEntry.date || today,
        weather: existingEntry.weather || '',
        teamMembers: existingEntry.teamMembers || '',
        workArea: existingEntry.workArea || '',
        activities: existingEntry.activities || '',
        problems: existingEntry.problems || '',
        mood: existingEntry.mood || '',
      });
    }
  }, [existingEntry]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSpeechResult = (field) => (text) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field] ? `${prev[field]} ${text}` : text,
    }));
  };

  const handleSave = async () => {
    if (!form.date) {
      showError(t('t.diary.dateReq'));
      return;
    }

    try {
      const entry = {
        ...form,
        updatedAt: new Date().toISOString(),
      };

      if (existingEntry?.id) {
        await db.diaryEntries.update(existingEntry.id, entry);
        updateDiaryEntry({ ...entry, id: existingEntry.id, _supabaseId: existingEntry._supabaseId });
        success(t('t.diary.updated'));
      } else {
        entry.createdAt = new Date().toISOString();
        const newId = await db.diaryEntries.add(entry);
        pushDiaryEntry({ ...entry, id: newId });
        success(t('t.diary.saved'));
      }

      // Formular zurücksetzen (nur bei Neuanlage)
      if (!existingEntry) {
        setForm({
          date: today,
          weather: '',
          teamMembers: '',
          workArea: '',
          activities: '',
          problems: '',
          mood: '',
        });
      }

      onSaved?.();
    } catch (err) {
      console.error('Diary save error:', err);
      showError(t('t.diary.saveErr'));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5 space-y-5"
    >
      {/* Datum */}
      <div>
        <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-1.5">
          {t('diary.date')}
        </label>
        <input
          type="date"
          value={form.date}
          onChange={(e) => update('date', e.target.value)}
          className="input w-full max-w-xs"
        />
      </div>

      {/* Wetter */}
      <div>
        <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-2">
          {t('diary.weather')}
        </label>
        <div className="flex flex-wrap gap-2">
          {WEATHER_OPTIONS.map((w) => (
            <motion.button
              key={w.value}
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => update('weather', form.weather === w.value ? '' : w.value)}
              className={`
                flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all
                ${form.weather === w.value
                  ? 'bg-bernstein/15 text-bernstein-700 ring-2 ring-bernstein/30 shadow-sm'
                  : 'bg-sand-50 text-stein hover:bg-sand-100'
                }
              `}
            >
              <span className="text-lg">{w.emoji}</span>
              <span>{tv(w.label)}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Team & Arbeitsbereich – nebeneinander auf Desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-1.5">
            {t('diary.team')}
          </label>
          <input
            type="text"
            value={form.teamMembers}
            onChange={(e) => update('teamMembers', e.target.value)}
            placeholder={t('diary.teamPh')}
            className="input w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-1.5">
            {t('diary.workArea')}
          </label>
          <input
            type="text"
            value={form.workArea}
            onChange={(e) => update('workArea', e.target.value)}
            placeholder={t('diary.workAreaPh')}
            className="input w-full"
          />
        </div>
      </div>

      {/* Aktivitäten */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-semibold text-stein/60 uppercase tracking-wider">
            {t('diary.activities')}
          </label>
          <SpeechButton onResult={handleSpeechResult('activities')} />
        </div>
        <textarea
          value={form.activities}
          onChange={(e) => update('activities', e.target.value)}
          placeholder={t('diary.activitiesPh')}
          rows={4}
          className="input w-full resize-y"
        />
      </div>

      {/* Probleme / Besonderheiten */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-semibold text-stein/60 uppercase tracking-wider">
            {t('diary.problems')}
          </label>
          <SpeechButton onResult={handleSpeechResult('problems')} />
        </div>
        <textarea
          value={form.problems}
          onChange={(e) => update('problems', e.target.value)}
          placeholder={t('diary.problemsPh')}
          rows={3}
          className="input w-full resize-y"
        />
        <p className="text-xs text-stein/40 mt-1 italic">
          {t('diary.problemsPh')}
        </p>
      </div>

      {/* Stimmung */}
      <div>
        <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-2">
          {t('diary.mood')}
        </label>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <motion.button
              key={m.emoji}
              type="button"
              whileTap={{ scale: 0.88 }}
              onClick={() => update('mood', form.mood === m.emoji ? '' : m.emoji)}
              className={`
                flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all
                ${form.mood === m.emoji
                  ? 'bg-success/10 ring-2 ring-success/30 shadow-sm scale-110'
                  : 'bg-sand-50 hover:bg-sand-100'
                }
              `}
            >
              <span className="text-2xl">{m.emoji}</span>
              <span className="text-[10px] text-stein/50 font-medium">{tv(m.label)}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-3 pt-2">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          className="btn-primary flex items-center gap-2"
        >
          <Save size={16} />
          {existingEntry ? t('diary.update') : t('diary.save')}
        </motion.button>
        {onCancel && (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={onCancel}
            className="btn-secondary flex items-center gap-2"
          >
            <X size={16} />
            {t('diary.cancel')}
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
