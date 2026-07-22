import Sidebar from './Sidebar';
import AnimatedOutlet from './AnimatedOutlet';

/**
 * Labor-Modus Layout:
 * - Linke Sidebar (240px, waldboden)
 * - Content-Bereich rechts, scrollbar
 */
export default function LabLayout() {
  return (
    <div className="flex min-h-screen min-h-dvh bg-kalkstein">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <AnimatedOutlet />
      </main>
    </div>
  );
}
