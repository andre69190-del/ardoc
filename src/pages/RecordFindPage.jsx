import { useMode } from '../context/ModeContext';
import { useI18n } from '../i18n/i18n';
import QuickCapture from '../components/finds/QuickCapture';
import FindForm from '../components/finds/FindForm';

/**
 * RecordFindPage – Zeigt je nach Modus das passende Formular:
 *   Feld-Modus  → QuickCapture (schnell, touch-optimiert)
 *   Labor-Modus → FindForm (vollständig, zweispaltig)
 */
export default function RecordFindPage() {
  const { isField } = useMode();
  const { t } = useI18n();

  if (isField) {
    return <QuickCapture />;
  }

  return (
    <div>
      {/* Header für Labor-Modus */}
      <div className="px-6 pt-6 pb-2">
        <h1 className="font-serif text-2xl text-waldboden">{t('rec.t')}</h1>
        <p className="text-sm text-stein mt-1">
          {t('rec.s')}
        </p>
      </div>
      <FindForm />
    </div>
  );
}
