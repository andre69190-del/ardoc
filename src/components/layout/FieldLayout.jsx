import { useNavigate } from 'react-router-dom';
import BottomNav from './BottomNav';
import { ArdocLogo } from './SplashScreen';
import AnimatedOutlet from './AnimatedOutlet';
import AccountChip from './AccountChip';
import HelpButton from '../shared/HelpButton';

/**
 * Feld-Modus Layout:
 * - Top-Bar mit Logo + Mode-Toggle
 * - Scrollbarer Content-Bereich
 * - Bottom Tab Bar
 */
export default function FieldLayout() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen min-h-dvh flex flex-col bg-kalkstein">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-kalkstein/95 backdrop-blur-md border-b border-sand/40 safe-top">
        <div className="flex items-center justify-between px-4 h-14">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 active:opacity-70 transition-opacity"
          >
            <ArdocLogo size={28} />
            <span className="font-serif text-lg text-waldboden">ARDOC</span>
          </button>
          <div className="flex items-center gap-1">
            <HelpButton />
            <AccountChip />
          </div>
        </div>
      </header>

      {/* Content – scrollbar, Platz für Bottom Nav */}
      <main className="flex-1 overflow-y-auto pb-20">
        <AnimatedOutlet />
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
