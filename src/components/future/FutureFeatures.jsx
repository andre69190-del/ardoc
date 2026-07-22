import { motion } from 'framer-motion';
import {
  ScanSearch, Sparkles, CalendarClock, FileScan, FileText,
  Satellite, Box, Glasses, Network, Users2, Lightbulb,
} from 'lucide-react';

/**
 * FutureFeatures – echte Zukunftsvisionen (Roadmap), Schwerpunkt KI.
 * Bereits umgesetzte Funktionen stehen jetzt unter „Features".
 * Mehrere Ideen bauen auf real existierender Forschung auf (z.B. ArchAIDE,
 * CNN-basierte Scherbenklassifikation) und sind damit absehbar machbar.
 */
const features = [
  {
    icon: Box,
    color: '#8B6C5C',
    bg: 'bg-waldboden/10',
    title: 'Automatische Photogrammetrie in der App',
    description: 'Heute schon möglich über externe Scan-Apps (Polycam, KIRI Engine …) und Import des Modells. Vollautomatisch direkt in der App ist rechenintensiv und bleibt Zukunft.',
    proven: true,
  },
  {
    icon: ScanSearch,
    color: '#C75B39',
    bg: 'bg-terracotta/10',
    title: 'KI-Abgleich mit Referenz-Datenbank',
    description: 'Über die vorhandene Foto-Bestimmung hinaus ein automatischer Abgleich mit einer großen Keramik-Referenzdatenbank (ArchAIDE-Stil) – braucht ein trainiertes Fachmodell.',
    proven: true,
  },
  {
    icon: Satellite,
    color: '#5B7B8C',
    bg: 'bg-info/10',
    title: 'Fundstellen-Vorhersage',
    description: 'Maschinelles Lernen auf LiDAR- und Satellitendaten, um potenzielle Fundstellen vor der Grabung einzugrenzen.',
    proven: true,
  },
  {
    icon: Network,
    color: '#5B7B8C',
    bg: 'bg-info/10',
    title: 'VR-Gruppenanalysen (remote)',
    description: 'Funde gemeinsam in VR begutachten und Expert:innen remote hinzuziehen – die Einzel-Ansicht in AR/VR gibt es bereits.',
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function FutureFeatures() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-6"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-bernstein/10 flex items-center justify-center">
          <Lightbulb size={20} className="text-bernstein" />
        </div>
        <div>
          <h3 className="font-serif text-lg text-waldboden">Zukunftsvisionen</h3>
          <p className="text-xs text-stein/50">
            Wohin die Reise gehen kann — Schwerpunkt künstliche Intelligenz
          </p>
        </div>
      </div>
      <p className="text-xs text-stein/55 leading-relaxed mb-5 max-w-2xl">
        Viele frühere Visionen sind inzwischen umgesetzt (Foto-Bestimmung, KI-Beschreibung,
        Citizen Science, Profilzeichnungen, AR/VR-Ansicht …) – sie stehen jetzt unter
        <span className="text-waldboden font-medium"> „Features"</span>. Hier bleiben die noch
        offenen Ideen. Mit <span className="text-success font-medium">„belegt"</span> markierte Punkte
        bauen auf real existierender Forschung auf und sind damit besonders absehbar.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <motion.div
              key={f.title}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="flex gap-3.5 p-3.5 rounded-xl border bg-sand-50/50 border-sand-100/60 hover:border-bernstein/30 transition-colors"
            >
              <div className={`w-10 h-10 rounded-xl ${f.bg} flex items-center justify-center shrink-0`}>
                <Icon size={18} style={{ color: f.color }} strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-sm font-semibold text-waldboden">{f.title}</p>
                  {f.done ? (
                    <span className="text-[9px] font-bold text-white bg-success px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                      umgesetzt
                    </span>
                  ) : f.proven && (
                    <span className="text-[9px] font-bold text-success bg-success/10 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                      belegt
                    </span>
                  )}
                </div>
                <p className="text-xs text-stein/60 leading-relaxed">{f.description}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
