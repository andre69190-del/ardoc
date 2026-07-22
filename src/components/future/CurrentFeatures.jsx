import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera, Search, BookOpen, MapPin, BarChart3, FileDown, Tag, QrCode,
  Smartphone, Monitor, Shield, CloudUpload, SunMoon, Layers, Image,
  CheckCircle2, BookKey, GraduationCap, Mic, Ruler, Boxes, History,
  Upload, Network, FileText, Globe, Users, Server, WifiOff, Box,
  Pencil, ShieldCheck, Languages, Accessibility, ScanText, Database, CalendarClock, Sparkles,
  ChevronDown, Footprints,
} from 'lucide-react';

/**
 * CurrentFeatures – „Was ARDOC kann". Jede Karte ist anklickbar und klappt eine
 * ausführliche Erklärung auf: Was ist das, wozu, wo finde ich es, Voraussetzungen.
 */
const GROUPS = [
  {
    title: 'Erfassung & Feld',
    items: [
      { icon: Camera, title: 'Funderfassung', description: 'Funde mit allen Details dokumentieren: Maße, Material, Fotos, GPS, Interpretation.', details: 'Das vollständige Fundformular (Seitenleiste → „Fund erfassen") führt durch Identifikation (Inventarnr., Grabung, Befund, Fundtyp, Material), Maße/Gewicht, Farbe und Munsell, Koordinaten samt Mess-Methode, Datierung, Interpretation und Paradata. Im Feld-Modus erscheint stattdessen die schnelle Erfassung. Voraussetzung: keine – funktioniert offline.' },
      { icon: Smartphone, title: 'Schnellerfassung (Feld)', description: 'Große Touch-Buttons, Fundtyp per Tippen, Sprachnotiz – optimiert für draußen.', details: 'Im Feld-Modus (untere Leiste → „Erfassen") sind die wichtigsten Felder mit großen Buttons erreichbar, damit die Erfassung auch mit Handschuhen und bei Sonne schnell geht. Wenig Tippen, klare Reihenfolge. Voraussetzung: keine.' },
      { icon: Image, title: 'Foto-Dokumentation', description: 'Mehrere Fotos pro Fund mit Labels, Kamera-Direktzugriff und geführtem Multi-Winkel-Modus.', details: 'Pro Fund beliebig viele Fotos mit Beschriftung; der geführte Modus erinnert an mehrere Aufnahmewinkel (für Photogrammetrie). Fotos werden lokal gespeichert und – mit Konto – in die Cloud geladen. Voraussetzung: Kamera-Erlaubnis im Browser.' },
      { icon: Ruler, title: 'Foto-Standards & Annotation', description: 'Hinweis auf Maßstab & Nordpfeil; Fotos beschriften und mit Markierungen versehen.', details: 'Vor der Aufnahme weist die App auf Maßstab und Nordpfeil hin (gute wissenschaftliche Praxis). Aufgenommene Fotos lassen sich direkt mit Pfeilen/Text annotieren. Voraussetzung: keine.' },
      { icon: Mic, title: 'Spracheingabe', description: 'Notizen und Interpretationen diktieren – praktisch mit schmutzigen Händen.', details: 'Das Mikrofon-Symbol neben „Interpretation" und „Bemerkungen" diktiert Text direkt ins Feld. Voraussetzung: Chrome/Edge, Mikrofon-Erlaubnis und HTTPS. Auf anderen Browsern erscheint ein Hinweis.' },
      { icon: ScanText, title: 'OCR-Texterkennung', description: 'Foto eines Fundzettels → durchsuchbarer Text, ins Notizfeld übernehmbar.', details: 'Ein abfotografierter Fundzettel wird per Tesseract.js im Browser in Text umgewandelt – läuft lokal und nach dem ersten Laden offline. Voraussetzung: keine (Sprachdaten werden einmalig geladen).' },
      { icon: MapPin, title: 'EXIF-GPS aus Fotos', description: 'Standort wird automatisch aus den Geodaten eines Fotos übernommen.', details: 'Enthält ein Foto GPS-Daten (EXIF), schlägt ARDOC die Position vor, sofern noch keine erfasst ist; die Mess-Methode wird auf „Foto-EXIF" gesetzt. Voraussetzung: Foto mit Standortdaten.' },
      { icon: QrCode, title: 'QR-Scanner', description: 'Fundzettel mit der Kamera scannen und den passenden Fund direkt öffnen.', details: 'Der gedruckte Fundzettel trägt einen QR-Code; ihn zu scannen öffnet genau diesen Fund. Voraussetzung: Kamera-Erlaubnis.' },
      { icon: Pencil, title: 'Profil- & Schnittzeichnungen', description: 'Skizzen direkt in der App zeichnen und als Foto am Fund speichern.', details: 'Ein einfacher Zeichen-Editor für Profil-/Schnittskizzen; das Ergebnis wird wie ein Foto am Fund gespeichert. Voraussetzung: keine.' },
      { icon: Boxes, title: 'Mengenfunde', description: 'Stückzahl je Fund erfassen – vom Einzelstück bis zur Scherbenkiste.', details: 'Das Feld „Menge" erlaubt es, statt eines Einzelstücks eine Stückzahl zu dokumentieren. Voraussetzung: keine.' },
      { icon: Layers, title: 'Verbleib & Proben', description: 'Lagerort dokumentieren und Einträge als Probe (z.B. ¹⁴C, Boden) kennzeichnen.', details: 'Lagerort/Verbleib festhalten und einen Eintrag als Probe markieren mit normierter Probenart (Dendro, Mikromorphologie, Flotation, ¹⁴C …). Proben erscheinen im Probenverzeichnis. Voraussetzung: keine.' },
      { icon: Footprints, title: 'Feldbegehung (Survey)', description: 'Oberflächenfunde bei der Prospektion erfassen – Begehungseinheiten, Sichtbarkeit, GPS, CSV-Export.', isNew: true, details: 'Eigenes Modul (Seitenleiste bzw. untere Leiste → „Begehung") für die systematische Feldbegehung ohne Grabung: Begehungseinheiten (Transekt, Quadrant, Geländebegehung, Einzelfund) mit Methode, Sichtbarkeit in %, Bodennutzung, Fläche (ha), GPS-Position, Fundzahl und Fundkategorien. Liste mit CSV-Export, voll offline-fähig, mit Konto synchronisiert. Voraussetzung: keine; für Cloud-Sync die Tabelle survey_units anlegen.' },
    ],
  },
  {
    title: 'Stratigraphie & Harris-Matrix',
    items: [
      { icon: Network, title: 'Harris-Matrix (vollständig)', description: 'Befunde und ihre Abfolge erfassen; die Harris-Matrix wird automatisch und normgerecht erzeugt.', details: 'Seitenleiste → „Stratigraphie". Lege Befunde an (Nummer, Typ, Beschreibung, optional Phase und TPQ/TAQ) und verknüpfe sie. ARDOC kennt die fachlich korrekten Beziehungstypen: „Superposition" (liegt über – senkrechter Pfeil, oben = später) und „gleichzeitig / = same as" (waagerechte Doppellinie). Beziehungen können als unsicher (gestrichelt) markiert werden. Die Matrix wird automatisch geschichtet: jüngstes oben, ältestes unten. Redundante (ableitbare) Linien werden weggelassen (transitive Reduktion), und ein Widerspruch/Ringschluss (A über B über C über A) wird erkannt und gemeldet. Phasen werden farblich gruppiert, „Negativ"-Befunde (Gruben/Gräben) gestrichelt umrandet. Boxen sind anklickbar; die Matrix lässt sich als PNG oder SVG exportieren. Voraussetzung: keine – funktioniert offline.' },
      { icon: Layers, title: 'Befund ↔ Fund verknüpft', description: 'Funde einem Befund zuordnen (Single-Context); von dort zu allen Funden springen.', details: 'Im Fundformular wählt man den zugehörigen Befund; in der Stratigraphie-Liste zeigt jeder Befund seine Funde und führt per Klick direkt zum Fund. Voraussetzung: vorher Befunde anlegen.' },
      { icon: CheckCircle2, title: 'Single-Context-Aufnahme', description: 'Typ-spezifische Aufnahme-Checkliste je Befundart (Schicht, Schnitt, Struktur, Grab).', details: 'Beim Anlegen eines Befunds blendet ARDOC die passende Aufnahme-Checkliste ein (deposit/cut/structure/burial) – als Erinnerung an die zu dokumentierenden Merkmale. Voraussetzung: keine.' },
      { icon: CalendarClock, title: 'Phasen & TPQ/TAQ', description: 'Befunde zu Bau-/Nutzungsphasen gruppieren und absolut datieren (Terminus post/ante quem).', details: 'Jeder Befund kann einer Phase zugeordnet und mit TPQ (frühestens) und TAQ (spätestens) absolut eingegrenzt werden. Phasen erscheinen in der Matrix farblich. Voraussetzung: keine.' },
    ],
  },
  {
    title: 'Fachstandards & Wissenschaft',
    items: [
      { icon: BookKey, title: 'Kontrollierte Vokabulare', description: 'Standardisierte Begriffe (Thesauri) nach LAD-BW für Fundtypen, Materialien, Epochen, Befundtypen.', details: 'Im Profi-Modus stehen normierte Auswahllisten statt Freitext – das hält Daten vergleichbar und auswertbar. Voraussetzung: Profi-Modus (Einstellungen).' },
      { icon: GraduationCap, title: 'Profi- & Hobby-Modus', description: 'Profi: kontrollierte Vokabulare, Epochen, Fundgattungen. Hobby: Freitext, weniger Felder.', details: 'Der Modus passt die Tiefe des Formulars an die Nutzergruppe an. Umschaltbar in den Einstellungen. Voraussetzung: keine.' },
      { icon: Ruler, title: 'Vertikale Einmessung', description: 'Höhe über NN und Tiefe je Fund – für die dreidimensionale Verortung.', details: 'Unter „Fundlage (vertikal)" werden Höhe (m ü. NN) und Tiefe (cm) erfasst – ergänzend zu den Koordinaten. Voraussetzung: keine.' },
      { icon: History, title: 'Datierung & Sicherheit', description: 'Datierungsmethode (typologisch, ¹⁴C, stratigraphisch …) und Sicherheitsgrad festhalten.', details: 'Zu jeder Datierung lassen sich Methode und Sicherheit dokumentieren – wichtig für die spätere Bewertung. Voraussetzung: keine.' },
      { icon: BookKey, title: 'PeriodO & Getty-AAT', description: 'Epochen und Materialien mit verlinkten, normierten Vokabularen (LOD) verknüpft.', details: 'Begriffe sind mit stabilen Linked-Open-Data-Identifikatoren hinterlegt – für Interoperabilität und Nachnutzung. Voraussetzung: keine.' },
      { icon: ShieldCheck, title: 'Validierung & Dubletten', description: 'Pflichtfeld-Prüfung und Warnung bei doppelten Inventarnummern.', details: 'Vor dem Speichern prüft ARDOC Pflichtfelder und warnt bei bereits vergebener Inventarnummer. Voraussetzung: keine.' },
      { icon: History, title: 'Änderungs-Historie', description: 'Audit-Log: wer hat wann was geändert – nachvollziehbar und prüfsicher.', details: 'Jede Änderung an einem Fund wird protokolliert. Voraussetzung: keine.' },
      { icon: Box, title: '3D-Modelle in AR/VR', description: 'glTF/GLB- oder Sketchfab-Modelle pro Fund einbetten, drehbar und in AR/VR ansehen.', details: 'Modelle aus Scan-Apps (Polycam, KIRI …) importieren, am Fund einbetten und per WebXR in AR/VR betrachten. Voraussetzung: 3D-Modell; AR braucht ein AR-fähiges Gerät.' },
      { icon: History, title: 'Paradata (Deutung)', description: 'Sicherheit der Deutung und alternative Deutung dokumentieren.', details: 'Neben der Interpretation lassen sich Sicherheit (sicher/wahrscheinlich/unsicher) und eine alternative Deutung festhalten – für Transparenz. Voraussetzung: keine.' },
      { icon: Database, title: 'Forschungsdatenbank-Abgleich', description: 'Epochen live in iDAI.chronontology nachschlagen.', details: 'Per Klick werden Epochen mit normierten Begriffen, Zeitspannen und stabilen Links aus iDAI.chronontology abgeglichen. Voraussetzung: Internet.' },
      { icon: CalendarClock, title: 'Datierungsvorschlag', description: 'Regelbasierter Epochen-Vorschlag aus Material/Fundgattung.', details: 'Aus Material und Fundgattung leitet ARDOC einen Datierungs-Vorschlag ab – als Hilfe, von Fachleuten zu bestätigen. Voraussetzung: keine.' },
    ],
  },
  {
    title: 'Übersicht & Analyse',
    items: [
      { icon: Search, title: 'Übersicht, Suche & Filter', description: 'Alle Funde durchsuchen, filtern (Typ, Status, Grabung) und sortieren. Raster & Liste.', details: 'Die Fundliste bietet Volltextsuche, Filter und Sortierung; im Dashboard führen die Fundtyp-Kacheln direkt zur gefilterten Liste. Voraussetzung: keine.' },
      { icon: MapPin, title: 'Karte & Offline-Karten', description: 'Funde auf der Karte; Kartenausschnitte für die Offline-Nutzung speichern.', details: 'Funde mit Koordinaten erscheinen auf der Karte; ein Ausschnitt lässt sich für die Offline-Nutzung im Feld vorab speichern. Voraussetzung: zum Speichern einmal online.' },
      { icon: Layers, title: 'Fundvergleich', description: 'Funde nebeneinander vergleichen – Unterschiede werden hervorgehoben.', details: '2–4 Funde werden Merkmal für Merkmal gegenübergestellt, Unterschiede hervorgehoben. Hinweis: Dieser Vergleich ist manuell, nicht KI-gestützt. Voraussetzung: keine.' },
      { icon: BarChart3, title: 'Statistik & Muster-Hinweise', description: 'Diagramme, Zeitverlauf, Kreuzanalyse und automatische statistische Hinweise.', details: 'Auswertungen zu Fundtypen, Erhaltung, Zeitverlauf und Kreuzanalysen, mit automatischen Hinweisen auf auffällige Muster. Voraussetzung: keine.' },
      { icon: BookOpen, title: 'Grabungstagebuch', description: 'Tägliche Doku: Wetter, Team, Arbeitsbereich, Aktivitäten, Probleme, Stimmung.', details: 'Strukturierte Tageseinträge dokumentieren den Grabungsverlauf; die KI kann daraus eine Tageszusammenfassung erstellen. Voraussetzung: keine.' },
    ],
  },
  {
    title: 'Export, Import & Archiv',
    items: [
      { icon: FileDown, title: 'PDF-Bericht & CSV', description: 'Druckfertige Fundberichte als PDF und vollständiger CSV-Export (UTF-8).', details: 'Über „Export" entstehen druckfertige PDF-Berichte und ein vollständiger CSV-Export. Voraussetzung: keine.' },
      { icon: Tag, title: 'Fundzettel-Druck', description: '8 Fundzettel pro A4-Seite mit echtem QR-Code.', details: 'Etiketten mit QR-Code zum Ausdrucken und in die Fundtüte legen – passend zum QR-Scanner. Voraussetzung: Drucker.' },
      { icon: FileText, title: 'Grabungsbericht-Generator', description: 'Mehrseitiger Bericht mit Kennzahlen und Fundübersicht auf Knopfdruck.', details: 'Erzeugt einen strukturierten Berichtsentwurf mit Kennzahlen und Fundübersicht. Voraussetzung: keine.' },
      { icon: Network, title: 'CIDOC-CRM & FAIR-Paket', description: 'Standardkonformer CIDOC-CRM-Export und FAIR-Archivpaket (ZIP).', details: 'Für die Langzeitarchivierung: CIDOC-CRM-Export und ein FAIR-/SIP-Deposit-Paket mit Metadaten. Voraussetzung: keine.' },
      { icon: Globe, title: 'GeoJSON, Shapefile & ADeX', description: 'Funde für GIS und Landesarchäologien exportieren.', details: 'GeoJSON und Shapefile (.shp/.shx/.dbf/.prj) für QGIS/QField/ArcGIS sowie ADeX-CSV für Ämter, Universitäten und Museen. Voraussetzung: keine.' },
      { icon: Upload, title: 'CSV- & Vermessungs-Import', description: 'Funde per CSV importieren; Vermessungspunkte einlesen.', details: 'Bestehende Funde per CSV importieren und Vermessungspunkte von Totalstation/GNSS einlesen. Voraussetzung: passende Datei.' },
      { icon: FileText, title: 'Verzeichnisse (Pflichtlisten)', description: 'Fund-, Befund-, Foto-, Proben- und Zeichnungsverzeichnis als CSV-ZIP.', details: 'Die Standard-Pflichtverzeichnisse der Grabungsdokumentation in einem ZIP; Geräte-/Plan-/Restaurierungslisten in den Einstellungen. Voraussetzung: keine.' },
    ],
  },
  {
    title: 'KI-Unterstützung',
    items: [
      { icon: Camera, title: 'Foto-Fundbestimmung', description: 'KI schlägt aus dem Foto Fundtyp, Material und Epoche vor.', details: 'Beim Foto schlägt die KI Fundtyp, Material und Epoche vor – on-device (Desktop) oder optional Cloud-KI auf jedem Gerät. Die finale Entscheidung trifft der Mensch. Voraussetzung: On-Device = Chrome/Desktop; Cloud-KI = Einschalten + Internet.' },
      { icon: Sparkles, title: 'KI-Keramik-/Fundklassifikation', description: 'Vertiefte Bestimmung (Ware, Form, Verzierung, Datierung) aus dem Foto.', details: 'Aus einem Einzelfoto schätzt die KI Ware, Form/Randtyp, Verzierung und Datierung mit Konfidenz und Alternativen – ein KI-Schätzwert, kein Fachmodell, immer prüfen. Voraussetzung: Cloud-KI aktiviert.' },
      { icon: Sparkles, title: 'KI-Fundbeschreibung', description: 'Erzeugt aus den Merkmalen eine sachliche Kurzbeschreibung.', details: 'Aus den ausgefüllten Feldern formuliert die KI eine sachliche Kurzbeschreibung zum Übernehmen und Prüfen. Voraussetzung: On-Device oder Cloud-KI.' },
      { icon: CalendarClock, title: 'KI-Tageszusammenfassung', description: 'Fasst die heutigen Funde und Tagebuch-Notizen zusammen.', details: 'Ein Klick fasst Funde und Tagebuch des Tages in wenigen Sätzen zusammen. Voraussetzung: On-Device oder Cloud-KI.' },
      { icon: FileText, title: 'KI-Berichtsassistent', description: 'Erzeugt aus den Funddaten einen Grabungsbericht-Entwurf.', details: 'Läuft lokal über die Chrome-KI (Gemini Nano), ohne Cloud/Kosten (Desktop). Voraussetzung: Chrome mit aktivierter Built-in AI.' },
      { icon: CloudUpload, title: 'Cloud-KI (optional, opt-in)', description: 'Bringt die KI auf jedes Gerät – bewusst opt-in und datenschutzbewusst.', details: 'Standard ist die lokale On-Device-KI. Wer mehr Leistung oder KI auf dem Handy will, aktiviert in den Einstellungen die Cloud-KI (Google Gemini über einen sicheren Proxy). Erst dann werden Inhalte übertragen. Voraussetzung: Einschalten + Internet.' },
    ],
  },
  {
    title: 'Zusammenarbeit & Plattform',
    items: [
      { icon: CloudUpload, title: 'Cloud-Sync', description: 'Daten und Fotos geräteübergreifend synchronisieren.', details: 'Im Feld erfassen, im Labor weiterarbeiten: mit Konto synchronisieren Funde und Fotos automatisch; bei offenen Geräten erscheinen Änderungen live. Voraussetzung: Konto (kein Demo).' },
      { icon: Users, title: 'Gruppen & Rollen', description: 'Gemeinsam dokumentieren mit Admin/Bearbeiter/Betrachter und Einladungscodes.', details: 'Teams teilen Befunde und Funde rollenbasiert. Voraussetzung: Konto.' },
      { icon: Users, title: 'Citizen Science', description: 'Bestimmungsvorschläge zu öffentlichen Funden sammeln; Fachleute bestätigen.', details: 'Die Öffentlichkeit kann Bestimmungsvorschläge einreichen, Fachleute bestätigen oder ablehnen sie. Voraussetzung: veröffentlichte Funde.' },
      { icon: Globe, title: 'Öffentliche Fundkataloge', description: 'Ausgewählte Funde publizieren (ohne Fotos).', details: 'Ausgewählte Funde lassen sich für Forschung und Öffentlichkeit freigeben. Voraussetzung: Konto.' },
      { icon: Shield, title: 'Konten & DSGVO', description: 'Login, Row-Level-Security, Datenexport und Konto-Löschung.', details: 'Sichere Konten mit zeilenbasierter Zugriffskontrolle, vollständigem Datenexport und unwiderruflicher Löschung. Voraussetzung: keine.' },
      { icon: Server, title: 'Self-Hosting', description: 'ARDOC auf eigenen Servern betreiben.', details: 'Für Institutionen mit eigenen Datenschutz-Anforderungen – Anleitung in der IT-Dokumentation. Voraussetzung: eigene Supabase-/Server-Instanz.' },
      { icon: WifiOff, title: 'Offline-Modus (PWA)', description: 'Voll funktionsfähig ohne Netz; installierbar wie eine App.', details: 'Nach dem ersten Laden funktioniert ARDOC offline und ist über „App installieren" wie eine native App nutzbar. Voraussetzung: einmal online laden.' },
      { icon: Languages, title: 'Mehrsprachigkeit', description: 'Oberfläche und Fachvokabular auf Deutsch und Englisch.', details: 'Umschaltbar; auch das Fachvokabular ist übersetzt. Voraussetzung: keine.' },
      { icon: Accessibility, title: 'Barrierefreiheit', description: 'Kontraste nach WCAG-AA, lesbar auch bei schwierigem Licht.', details: 'Hohe Kontraste, Tastatur- und Screenreader-tauglich. Voraussetzung: keine.' },
    ],
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: Math.min(i * 0.02, 0.3), duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  }),
};

const totalCount = GROUPS.reduce((n, g) => n + g.items.length, 0);

export default function CurrentFeatures() {
  const [open, setOpen] = useState(null);
  let idx = 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-6"
    >
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <CheckCircle2 size={20} className="text-terracotta" />
        </div>
        <div>
          <h3 className="font-serif text-lg text-waldboden">Was ARDOC kann</h3>
          <p className="text-xs text-stein/50">{totalCount} Funktionen — zum Aufklappen antippen</p>
        </div>
      </div>

      <div className="space-y-6">
        {GROUPS.map((group) => (
          <div key={group.title}>
            <h4 className="text-xs font-semibold text-stein/45 uppercase tracking-wider mb-2.5">{group.title}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {group.items.map((f) => {
                const Icon = f.icon;
                const i = idx++;
                const key = group.title + '|' + f.title;
                const isOpen = open === key;
                return (
                  <motion.button
                    type="button"
                    key={f.title}
                    custom={i}
                    variants={cardVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    onClick={() => setOpen(isOpen ? null : key)}
                    aria-expanded={isOpen}
                    className={`text-left flex flex-col gap-2 p-3 rounded-xl border transition-colors ${
                      f.isNew ? 'bg-success/[0.04] border-success/20' : 'bg-sand-50/50 border-sand-100/60'
                    } ${isOpen ? 'ring-1 ring-terracotta/30' : 'hover:border-terracotta/30'}`}
                  >
                    <div className="flex gap-3 items-start">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        f.isNew ? 'bg-success/10' : 'bg-terracotta/8'
                      }`}>
                        <Icon size={15} className={f.isNew ? 'text-success' : 'text-terracotta'} strokeWidth={1.5} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-semibold text-waldboden">{f.title}</p>
                          {f.isNew && (
                            <span className="text-[9px] font-bold text-success bg-success/10 px-1.5 py-0.5 rounded-full uppercase tracking-wider">Neu</span>
                          )}
                        </div>
                        <p className="text-[11px] text-stein/55 leading-relaxed">{f.description}</p>
                      </div>
                      <ChevronDown size={14} className={`text-stein/40 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </div>
                    <AnimatePresence initial={false}>
                      {isOpen && f.details && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="text-[11px] text-stein/70 leading-relaxed overflow-hidden border-t border-sand-100 pt-2"
                        >
                          {f.details}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
