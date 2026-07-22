import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, PlusCircle, List } from 'lucide-react';
import { useMode } from '../context/ModeContext';
import { useI18n } from '../i18n/i18n';
import DiaryForm from '../components/diary/DiaryForm';
import DiaryList from '../components/diary/DiaryList';
import DailySummary from '../components/diary/DailySummary';

export default function DiaryPage() {
  const { isLab } = useMode();
  const { t } = useI18n();
  const [view, setView] = useState('list'); // 'list' | 'form'

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
            <BookOpen size={20} className="text-info" strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="font-serif text-2xl text-waldboden">{t('page.diary.t')}</h1>
            <p className="text-sm text-stein">{t('page.diary.s')}</p>
          </div>
        </div>

        {/* Toggle Buttons */}
        <div className="flex items-center gap-1 bg-sand-50 rounded-xl p-1">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setView('list')}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
              ${view === 'list'
                ? 'bg-white text-waldboden shadow-sm'
                : 'text-stein/50 hover:text-stein'
              }
            `}
          >
            <List size={14} />
            {t('diary.entries')}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setView('form')}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
              ${view === 'form'
                ? 'bg-white text-waldboden shadow-sm'
                : 'text-stein/50 hover:text-stein'
              }
            `}
          >
            <PlusCircle size={14} />
            {t('diary.newEntry')}
          </motion.button>
        </div>
      </div>

      {/* KI-Tageszusammenfassung (Cloud oder on-device) */}
      <DailySummary />

      {/* Lab Mode: Nebeneinander */}
      {isLab ? (
        <div className="grid grid-cols-5 gap-6">
          <div className="col-span-2">
            <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider mb-3">
              {t('diary.newEntry')}
            </h3>
            <DiaryForm onSaved={() => {}} />
          </div>
          <div className="col-span-3">
            <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider mb-3">
              {t('diary.allEntries')}
            </h3>
            <DiaryList onNewEntry={() => {}} />
          </div>
        </div>
      ) : (
        /* Field Mode: Tab-Wechsel */
        <AnimatePresence mode="wait">
          {view === 'list' ? (
            <motion.div
              key="list"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
            >
              <DiaryList onNewEntry={() => setView('form')} />
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.2 }}
            >
              <DiaryForm
                onSaved={() => setView('list')}
                onCancel={() => setView('list')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
