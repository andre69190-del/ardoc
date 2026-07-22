import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  PlusCircle,
  BookOpen,
  GitCompareArrows,
  BarChart3,
  FileDown,
  CheckCircle2,
  Sparkles,
  Settings,
  Users,
  Globe,
  Layers,
  Map,
  QrCode,
  Lightbulb,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Footprints,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArdocLogo } from './SplashScreen';
import { useI18n } from '../../i18n/i18n';
import { useAuth } from '../../context/AuthContext';
import HelpButton from '../shared/HelpButton';

const menuItems = [
  { to: '/',             icon: LayoutDashboard,  key: 'nav.dashboard' },
  { to: '/stratigraphie', icon: Layers,          key: 'nav.stratigraphy' },
  { to: '/survey',        icon: Footprints,      key: 'nav.survey' },
  { to: '/plan',          icon: Map,             key: 'nav.plan' },
  { to: '/funde',        icon: Search,           key: 'nav.finds' },
  { to: '/erfassen',     icon: PlusCircle,       key: 'nav.record_find' },
  { to: '/scannen',      icon: QrCode,           key: 'nav.scan' },
  { to: '/tagebuch',     icon: BookOpen,         key: 'nav.diary' },
  { to: '/vergleich',    icon: GitCompareArrows, key: 'nav.compare_long' },
  { to: '/statistiken',  icon: BarChart3,        key: 'nav.statistics' },
  { to: '/export',       icon: FileDown,         key: 'nav.export' },
  { to: '/gruppen',      icon: Users,            key: 'nav.groups' },
  { to: '/katalog',      icon: Globe,            key: 'nav.catalog' },
  { to: '/vorschlaege',  icon: Lightbulb,        key: 'nav.suggestions' },
  { to: '/features',     icon: CheckCircle2,     key: 'nav.features' },
  { to: '/zukunft',      icon: Sparkles,         key: 'nav.future' },
  { to: '/feedback',     icon: MessageSquare,    key: 'nav.feedback' },
  { to: '/settings',     icon: Settings,         key: 'nav.settings' },
];

const LS_KEY = 'ardoc-sidebar-collapsed';

export default function Sidebar() {
  const { t } = useI18n();
  const { user, isDemo } = useAuth();
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem(LS_KEY) === 'true';
  });

  const synced = !isDemo && !!user;
  const accName = isDemo
    ? t('acct.demo')
    : (user?.user_metadata?.name || user?.email || t('acct.account'));
  const accInitial = (accName?.[0] || '?').toUpperCase();

  useEffect(() => {
    localStorage.setItem(LS_KEY, String(collapsed));
  }, [collapsed]);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
      className="h-screen sticky top-0 bg-waldboden flex flex-col overflow-hidden shrink-0"
    >
      {/* Logo Header */}
      <div className="px-3 py-4 flex items-center gap-3 border-b border-white/10 min-h-[60px]">
        <div className="shrink-0 flex items-center justify-center w-10">
          <ArdocLogo size={28} />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.15 }}
              className="flex flex-col overflow-hidden whitespace-nowrap"
            >
              <span className="font-serif text-lg text-kalkstein leading-tight">ARDOC</span>
              <span className="text-[10px] text-kalkstein/40 tracking-wider uppercase">Documentation</span>
            </motion.div>
          )}
        </AnimatePresence>
        {!collapsed && (
          <HelpButton className="ml-auto !text-kalkstein/55 hover:!text-terracotta-300 hover:!bg-white/10" />
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-2 px-2 overflow-y-auto scrollbar-hidden">
        <ul className="space-y-0.5">
          {menuItems.map(({ to, icon: Icon, key }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                title={collapsed ? t(key) : undefined}
                className="group relative flex items-center gap-3 px-2 py-2 rounded-xl text-sm transition-colors"
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active"
                        className="absolute inset-0 bg-white/10 rounded-xl"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <div className="shrink-0 flex items-center justify-center w-10">
                      <Icon
                        size={20}
                        strokeWidth={1.5}
                        className={`relative z-10 transition-colors ${
                          isActive ? 'text-terracotta-300' : 'text-kalkstein/50 group-hover:text-kalkstein/70'
                        }`}
                      />
                    </div>
                    <AnimatePresence>
                      {!collapsed && (
                        <motion.span
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: 'auto' }}
                          exit={{ opacity: 0, width: 0 }}
                          transition={{ duration: 0.15 }}
                          className={`relative z-10 font-medium transition-colors whitespace-nowrap overflow-hidden ${
                            isActive ? 'text-kalkstein' : 'text-kalkstein/60 group-hover:text-kalkstein/80'
                          }`}
                        >
                          {t(key)}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom: Konto-Status + Collapse Button */}
      <div className="px-2 py-3 border-t border-white/10 space-y-2">
        <NavLink
          to="/settings"
          title={accName}
          className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/10 transition-colors"
        >
          <div className="relative shrink-0 flex items-center justify-center w-10">
            <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-kalkstein/80 text-xs font-semibold">
              {accInitial}
            </div>
            <span className={`absolute bottom-0 right-1 w-2.5 h-2.5 rounded-full border-2 border-waldboden ${synced ? 'bg-success' : 'bg-bernstein'}`} />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.15 }}
                className="flex flex-col overflow-hidden whitespace-nowrap"
              >
                <span className="text-xs font-medium text-kalkstein truncate max-w-[150px]">{accName}</span>
                <span className="text-[10px] text-kalkstein/45">{synced ? t('acct.synced') : t('acct.local')}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </NavLink>

        <button
          onClick={() => setCollapsed((c) => !c)}
          className="flex items-center justify-center w-full py-1.5 rounded-lg hover:bg-white/10 transition-colors text-kalkstein/50 hover:text-kalkstein/80"
          title={collapsed ? t('nav.expand') : t('nav.collapse')}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>
    </motion.aside>
  );
}
