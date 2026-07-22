import { Shield, ArrowRight } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * Öffentliche Datenschutz- & Impressum-Seite (/datenschutz), ohne Login erreichbar.
 * VORLAGE: Bitte die [eckigen Platzhalter] mit euren echten Angaben füllen.
 */
export default function PrivacyPage() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-kalkstein">
      <header className="bg-waldboden text-kalkstein">
        <div className="max-w-3xl mx-auto px-6 py-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
            <Shield size={20} className="text-terracotta-300" />
          </div>
          <div>
            <h1 className="font-serif text-2xl">{t('page.privacy.t')}</h1>
            <p className="text-sm text-kalkstein/60">{t('page.privacy.s')}</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 text-sm text-stein/80 leading-relaxed space-y-6">
        <section>
          <h2 className="font-serif text-lg text-waldboden mb-2">Verantwortlich</h2>
          <p>
            Team Maßbots Walldorf<br />
            [Anschrift – bitte ergänzen]<br />
            Kontakt: massbots.walldorf@gmail.com
          </p>
        </section>

        <section>
          <h2 className="font-serif text-lg text-waldboden mb-2">Welche Daten werden verarbeitet?</h2>
          <p>
            Im Demo-Modus werden alle Daten ausschließlich lokal in deinem Browser (IndexedDB)
            gespeichert; es werden keine Daten an Server übertragen. Mit einem Konto verarbeiten wir
            deine E-Mail-Adresse (zur Anmeldung) sowie die von dir erfassten Grabungsdaten (Funde,
            Tagebuch, Fotos, optionale Standortdaten) zum Zweck der Funddokumentation und der
            geräteübergreifenden Synchronisation.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-lg text-waldboden mb-2">Rechtsgrundlage</h2>
          <p>
            Die Verarbeitung erfolgt zur Erfüllung des Nutzungsverhältnisses (Art. 6 Abs. 1 lit. b
            DSGVO) sowie auf Grundlage deiner Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), etwa bei der
            freiwilligen Veröffentlichung von Funden im öffentlichen Katalog. Eine erteilte
            Einwilligung kannst du jederzeit mit Wirkung für die Zukunft widerrufen.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-lg text-waldboden mb-2">Speicherort & Auftragsverarbeiter</h2>
          <p>
            Konto- und synchronisierte Daten werden bei Supabase (Server in der EU) gespeichert; das
            Hosting der App erfolgt über Vercel. Mit beiden Anbietern besteht bzw. ist ein Vertrag
            zur Auftragsverarbeitung (Art. 28 DSGVO) abzuschließen. Der Zugriff ist durch
            Row-Level-Security auf den jeweiligen Nutzer bzw. seine Gruppen beschränkt.
            Veröffentlichte Funde im öffentlichen Katalog sind bewusst für alle sichtbar (ohne Fotos)
            und können jederzeit zurückgezogen werden.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-lg text-waldboden mb-2">Speicherdauer</h2>
          <p>
            Wir speichern deine Daten, solange dein Konto besteht. Bei Löschung des Kontos werden
            alle zugehörigen Cloud-Daten unwiderruflich entfernt. Lokal im Browser gespeicherte Daten
            kannst du jederzeit selbst löschen (Browserdaten bzw. App-Einstellungen).
          </p>
        </section>

        <section>
          <h2 className="font-serif text-lg text-waldboden mb-2">Cookies & Tracking</h2>
          <p>
            ARDOC setzt keine Werbe- oder Tracking-Cookies ein und bindet keine Analyse-Dienste
            Dritter ein. Technisch notwendige Speicherung (z.B. Anmelde-Sitzung, lokale Funddaten)
            erfolgt ausschließlich auf deinem Gerät.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-lg text-waldboden mb-2">Deine Rechte</h2>
          <p>
            Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung,
            Widerspruch und Datenübertragbarkeit. In den Einstellungen kannst du jederzeit deine
            Daten als Datei exportieren und dein Konto samt aller Daten unwiderruflich löschen.
            Außerdem steht dir ein Beschwerderecht bei einer Datenschutz-Aufsichtsbehörde zu (in
            Baden-Württemberg: der Landesbeauftragte für den Datenschutz und die Informationsfreiheit).
            Bei Fragen wende dich an massbots.walldorf@gmail.com.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-lg text-waldboden mb-2">Hinweis</h2>
          <p className="text-xs text-stein/50">
            Diese Seite ist eine Vorlage und ersetzt keine Rechtsberatung. Vor einem produktiven
            Einsatz mit echten Nutzerdaten sind die Anschrift zu ergänzen, die Auftragsverarbeitungs-
            Verträge zu schließen und die Angaben rechtlich zu prüfen.
          </p>
        </section>

        <div className="pt-4 border-t border-sand-200">
          <a href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta hover:text-terracotta-700">
            Zurück zu ARDOC <ArrowRight size={15} />
          </a>
        </div>
      </main>
    </div>
  );
}
