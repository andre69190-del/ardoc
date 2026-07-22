import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/i18n';

/**
 * AccountChip – kompakter, immer sichtbarer Konto-Status (für die Feld-Top-Bar).
 * Grüner Punkt = angemeldet (Cloud-Sync), bernsteinfarben = Demo/Gast (nur lokal).
 * Klick führt zu den Einstellungen.
 */
export default function AccountChip() {
  const { user, isDemo } = useAuth();
  const { t } = useI18n();

  const synced = !isDemo && !!user;
  const label = isDemo
    ? t('acct.demo')
    : (user?.user_metadata?.name || user?.email || t('acct.account'));

  return (
    <Link
      to="/settings"
      title={label}
      className="flex items-center gap-2 max-w-[55vw] px-2.5 py-1.5 rounded-full bg-sand-100/70 hover:bg-sand-200/70 transition-colors"
    >
      <span className={`w-2 h-2 rounded-full shrink-0 ${synced ? 'bg-success' : 'bg-bernstein'}`} />
      <span className="text-xs font-medium text-waldboden truncate">{label}</span>
    </Link>
  );
}
