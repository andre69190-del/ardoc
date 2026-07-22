import { STATUS_COLORS } from '../../utils/constants';
import { useI18n } from '../../i18n/i18n';

/**
 * Status-Badge für den Fund-Workflow.
 * @param {string} status – Erfasst | Gewaschen | Beschriftet | Inventarisiert | Publiziert
 * @param {string} size   – 'sm' | 'md'
 */
export default function StatusBadge({ status, size = 'sm' }) {
  const { tv } = useI18n();
  const colors = STATUS_COLORS[status] || { bg: 'bg-stein/10', text: 'text-stein', dot: 'bg-stein' };

  const sizeClasses = size === 'md'
    ? 'px-3 py-1 text-xs'
    : 'px-2 py-0.5 text-[10px]';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${colors.bg} ${colors.text} ${sizeClasses}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
      {tv(status)}
    </span>
  );
}
