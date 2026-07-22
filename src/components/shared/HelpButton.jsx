import { useNavigate } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * HelpButton – ein-Klick-Hilfe. Führt zur Funktions-Anleitung (HowItWorks
 * steht oben auf der Features-Seite). Auf jeder Seite über die Top-Bar
 * bzw. Sidebar erreichbar, damit auch Anfänger jederzeit Hilfe finden.
 */
export default function HelpButton({ className = '' }) {
  const navigate = useNavigate();
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => navigate('/features')}
      title={t('help.open')}
      aria-label={t('help.open')}
      className={`flex items-center justify-center w-9 h-9 rounded-full text-stein/60 hover:text-terracotta hover:bg-terracotta/10 active:scale-95 transition-all ${className}`}
    >
      <HelpCircle size={20} strokeWidth={1.75} />
    </button>
  );
}
