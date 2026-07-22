import { CupSoda, Sword, Bone, Mountain, GlassWater, Blocks, Leaf, HelpCircle } from 'lucide-react';

const ICONS = {
  Keramik:     CupSoda,
  Metall:      Sword,
  Knochen:     Bone,
  Stein:       Mountain,
  Glas:        GlassWater,
  Baumaterial: Blocks,
  Organisch:   Leaf,
  Sonstiges:   HelpCircle,
};

const COLORS = {
  Keramik:     'text-terracotta',
  Metall:      'text-bernstein-600',
  Knochen:     'text-waldboden/60',
  Stein:       'text-stein',
  Glas:        'text-info',
  Baumaterial: 'text-waldboden',
  Organisch:   'text-success',
  Sonstiges:   'text-stein/50',
};

const BG_COLORS = {
  Keramik:     'bg-terracotta/10',
  Metall:      'bg-bernstein/10',
  Knochen:     'bg-sand',
  Stein:       'bg-stein/10',
  Glas:        'bg-info/10',
  Baumaterial: 'bg-waldboden/10',
  Organisch:   'bg-success/10',
  Sonstiges:   'bg-kalkstein',
};

/**
 * Zeigt das passende Icon für einen Fundtyp.
 * @param {string}  type       – Keramik | Metall | Knochen | Stein | Glas | Sonstiges
 * @param {number}  size       – Icon-Größe in px
 * @param {boolean} withBg     – Runden Hintergrund anzeigen
 * @param {string}  className  – Zusätzliche Klassen
 */
export default function FundTypeIcon({ type, size = 20, withBg = false, className = '' }) {
  const Icon = ICONS[type] || HelpCircle;
  const colorClass = COLORS[type] || 'text-stein';
  const bgClass = BG_COLORS[type] || 'bg-stein/10';

  if (withBg) {
    const containerSize = size < 20 ? 'w-8 h-8' : size < 28 ? 'w-10 h-10' : 'w-12 h-12';
    return (
      <div className={`${containerSize} rounded-xl ${bgClass} flex items-center justify-center shrink-0 ${className}`}>
        <Icon size={size} strokeWidth={1.5} className={colorClass} />
      </div>
    );
  }

  return <Icon size={size} strokeWidth={1.5} className={`${colorClass} ${className}`} />;
}
