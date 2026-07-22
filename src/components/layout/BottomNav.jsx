import { NavLink } from 'react-router-dom';
import { Search, PlusCircle, BookOpen, Footprints, Users, CheckCircle2, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { useI18n } from '../../i18n/i18n';

const tabs = [
  { to: '/funde',      icon: Search,       key: 'nav.overview' },
  { to: '/erfassen',   icon: PlusCircle,   key: 'nav.record' },
  { to: '/tagebuch',   icon: BookOpen,     key: 'nav.diary' },
  { to: '/survey',     icon: Footprints,   key: 'nav.survey' },
  { to: '/gruppen',    icon: Users,        key: 'nav.groups' },
  { to: '/features',   icon: CheckCircle2, key: 'nav.features' },
  { to: '/settings',   icon: Settings,     key: 'nav.settings' },
];

export default function BottomNav() {
  const { t } = useI18n();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-sand/60 safe-bottom">
      <div className="flex items-stretch justify-around h-16 max-w-lg mx-auto">
        {tabs.map(({ to, icon: Icon, key }) => (
          <NavLink
            key={to}
            to={to}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 relative"
          >
            {({ isActive }) => (
              <>
                {/* Active indicator line */}
                {isActive && (
                  <motion.div
                    layoutId="bottomnav-indicator"
                    className="absolute -top-px left-3 right-3 h-[2px] rounded-full bg-terracotta"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2 : 1.5}
                  className={`transition-colors ${
                    isActive ? 'text-terracotta' : 'text-stein/60'
                  }`}
                />
                <span
                  className={`text-[10px] font-medium transition-colors ${
                    isActive ? 'text-terracotta' : 'text-stein/50'
                  }`}
                >
                  {t(key)}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
