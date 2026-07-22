import { motion } from 'framer-motion';
import { PlusCircle, Camera, BookOpen, FileDown, Compass } from 'lucide-react';

const steps = [
  {
    icon: PlusCircle,
    title: '1. Fund erfassen',
    description:
      'Tippe auf "Erfassen" und trage deinen Fund ein: Fundtyp, Material, Maße und eine Interpretation. ' +
      'Im Hobby-Modus reicht Freitext, im Profi-Modus gibt es fertige Fachbegriffe zur Auswahl.',
  },
  {
    icon: Camera,
    title: '2. Foto & Standort',
    description:
      'Mach direkt Fotos vom Fund (mehrere Ansichten möglich) und erfasse den Standort per GPS. ' +
      'So ist jeder Fund eindeutig dokumentiert und auf der Karte auffindbar.',
  },
  {
    icon: BookOpen,
    title: '3. Tagebuch führen',
    description:
      'Halte im Grabungstagebuch fest, was an einem Tag passiert ist: Wetter, Team, Arbeitsbereich ' +
      'und Beobachtungen. Das ergänzt die einzelnen Funde mit dem großen Bild.',
  },
  {
    icon: FileDown,
    title: '4. Auswerten & Exportieren',
    description:
      'Vergleiche Funde, sieh dir Statistiken an und erstelle fertige PDF-Berichte oder ' +
      'Fundzettel mit QR-Codes – bereit zum Drucken oder Teilen.',
  },
];

export default function HowItWorks() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-6 mb-6"
    >
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-bernstein/10 flex items-center justify-center">
          <Compass size={20} className="text-bernstein" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="font-serif text-lg text-waldboden">So funktioniert ARDOC</h3>
          <p className="text-xs text-stein/50">In vier Schritten von der Grabung zum Bericht</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="flex gap-3 p-4 rounded-xl bg-sand-50/50 border border-sand-100/60"
            >
              <div className="w-9 h-9 rounded-lg bg-bernstein/10 flex items-center justify-center shrink-0">
                <Icon size={17} className="text-bernstein" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-waldboden mb-1">{s.title}</p>
                <p className="text-xs text-stein/60 leading-relaxed">{s.description}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
