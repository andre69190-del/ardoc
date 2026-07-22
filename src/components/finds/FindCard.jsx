import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import FundTypeIcon from '../shared/FundTypeIcon';
import StatusBadge from '../shared/StatusBadge';
import { useI18n } from '../../i18n/i18n';

/**
 * Placeholder-SVG wenn kein Foto vorhanden.
 */
function NoPhotoPlaceholder({ findType }) {
  const colors = {
    Keramik: '#C75B39', Metall: '#D4A843', Knochen: '#8B8680',
    Stein: '#8B8680', Glas: '#5B7B8C', Sonstiges: '#8B8680',
  };
  const c = colors[findType] || '#8B8680';
  return (
    <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${c}15` }}>
      <FundTypeIcon type={findType} size={28} />
    </div>
  );
}

/**
 * FindCard – Wiederverwendbare Fund-Kachel.
 *
 * @param {Object}  find      – Fund-Objekt aus DB
 * @param {number}  index     – Index für staggered animation
 * @param {string}  variant   – 'card' (grid) | 'row' (list)
 */
export default function FindCard({ find, index = 0, variant = 'card' }) {
  const navigate = useNavigate();
  const { tv } = useI18n();
  const thumb = find.photos?.[0]?.dataUrl;
  const subtitle = [find.findType, find.material].filter(Boolean).map(tv).join(' – ');

  const handleClick = () => navigate(`/funde/${find.id}`);

  // ── List Row Variant ─────────────────────────
  if (variant === 'row') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.03, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        onClick={handleClick}
        className="card flex items-center gap-3 p-3 cursor-pointer hover:shadow-card-hover transition-shadow"
      >
        {/* Thumbnail */}
        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-sand-light">
          {thumb ? (
            <img src={thumb} alt="" className="w-full h-full object-cover" />
          ) : (
            <NoPhotoPlaceholder findType={find.findType} />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-stein/60">{find.inventoryNumber}</span>
            <StatusBadge status={find.status} />
          </div>
          <p className="text-sm font-medium text-waldboden truncate mt-0.5">
            {subtitle || tv(find.findType)}
          </p>
          <p className="text-xs text-stein/50 truncate">
            {find.siteName}{find.context ? ` · ${find.context}` : ''}
          </p>
        </div>

        {/* Type icon */}
        <FundTypeIcon type={find.findType} size={18} className="shrink-0" />
      </motion.div>
    );
  }

  // ── Card (Grid) Variant ──────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      onClick={handleClick}
      className="card overflow-hidden cursor-pointer hover:shadow-card-hover transition-all group"
    >
      {/* Thumbnail */}
      <div className="aspect-[4/3] overflow-hidden bg-sand-light relative">
        {thumb ? (
          <img
            src={thumb}
            alt={find.inventoryNumber}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <NoPhotoPlaceholder findType={find.findType} />
        )}
        {/* Status overlay */}
        <div className="absolute top-2 right-2">
          <StatusBadge status={find.status} />
        </div>
        {/* Type icon overlay */}
        <div className="absolute bottom-2 left-2">
          <FundTypeIcon type={find.findType} size={16} withBg />
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-[10px] font-mono text-stein/50 mb-0.5">{find.inventoryNumber}</p>
        <p className="text-sm font-semibold text-waldboden truncate">{subtitle || tv(find.findType)}</p>
        <p className="text-xs text-stein/50 truncate mt-0.5">
          {find.siteName}
        </p>
      </div>
    </motion.div>
  );
}
