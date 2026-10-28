import { Shield, ArrowRight } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * Öffentliche Impressum- & Datenschutz-Seite (/datenschutz), ohne Login erreichbar.
 * Stand: Oktober 2026.
 */
function S({ title, children }) {
  return (
    <section>
      <h2 className="font-serif text-lg text-waldboden mb-2">{title}</h2>
      {children}
    </section>
  );
}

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
        <h2 className="font-serif text-2xl text-waldboden">Impressum</h2>
        <S title="Angaben gemäß § 5 DDG">
          <p>
            Andre Arndt<br />
            Bürgermeister-Willinger-Str. 77<br />
            69190 Walldorf<br />
            Deutschland<br />
            E-Mail: <a className="underline" href="mailto:farndt691@gmail.com">farndt691@gmail.com</a>
          </p>
          <p className="mt-2">
            ARDOC ist ein privates, nicht-kommerzielles Projekt, entstanden im Rahmen der FIRST LEGO League
            (Team Maßbots, Walldorf). Verantwortlich ist die oben genannte erwachsene Person, nicht die Kinder des Teams.
          </p>
        </S>
        <S title="Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV">
          <p>Andre Arndt, Anschrift wie oben</p>
        </S>
        <S title="Haftung und Streitbeilegung">
          <p>
            Die Inhalte wurden mit Sorgfalt erstellt; für Richtigkeit, Vollständigkeit und Aktualität wird keine Gewähr
            übernommen. Für Inhalte verlinkter fremder Seiten sind ausschließlich deren Betreiber verantwortlich.
            Ich bin nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer
            Verbraucherschlichtungsstelle teilzunehmen.
          </p>
        </S>

        <h2 className="font-serif text-2xl text-waldboden pt-4">Datenschutzerklärung</h2>
        <S title="1. Verantwortlicher">
          <p>Andre Arndt, Anschrift und E-Mail wie im Impressum oben.</p>
        </S>

        <S title="2. Aufruf der App (Server-Protokolle)">
          <p>
            Die App wird von einem selbst betriebenen Server bei der netcup GmbH (Daimlerstraße 25, 76185 Karlsruhe,
            Rechenzentrum in Deutschland) ausgeliefert. Dabei verarbeitet der Webserver technisch notwendige Daten
            (IP-Adresse, Zeitpunkt, aufgerufene Datei, Browser-Kennung), um die App auszuliefern und abzusichern
            (Art. 6 Abs. 1 lit. f DSGVO). Die Protokolle werden nicht ausgewertet und nur so lange gespeichert,
            wie es dafür erforderlich ist. Schriftarten und Programmdateien liegen auf diesem Server; es wird
            keine Verbindung zu Google Fonts aufgebaut.
          </p>
        </S>

        <S title="3. Demo-Modus und lokale Speicherung">
          <p>
            Im Demo-Modus werden deine Daten ausschließlich lokal in deinem Browser (IndexedDB, localStorage)
            gespeichert. Ein Service Worker speichert App-Dateien und bereits angesehene Kartenausschnitte im
            Browser-Cache, damit ARDOC offline funktioniert. Diese Daten kannst du jederzeit über die
            Browser-Einstellungen oder in der App löschen.
          </p>
        </S>

        <S title="4. Konto, Synchronisation und Datenbank (Supabase)">
          <p>
            Anmeldung, Synchronisation, Gruppen, Lizenzprüfung und der öffentliche Fundkatalog nutzen den Dienst
            Supabase (Supabase, Inc., USA). Schon beim Start der App wird dazu eine Verbindung aufgebaut; dabei
            erhält Supabase technisch bedingt deine IP-Adresse. Mit einem Konto verarbeiten wir deine E-Mail-Adresse
            (Anmeldung) und die von dir erfassten Grabungsdaten (Funde, Tagebuch, Fotos, optional Standortdaten).
          </p>
          <p className="mt-2">
            Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (von dir gewünschte Konto-Funktion) bzw. Art. 6 Abs. 1
            lit. f DSGVO (Verbindungsaufbau beim Start). Supabase arbeitet als Auftragsverarbeiter (Art. 28 DSGVO).
            Soweit Daten in die USA gelangen können, stützt sich die Übermittlung auf die EU-Standardvertragsklauseln
            im Auftragsverarbeitungsvertrag von Supabase bzw. das EU-US Data Privacy Framework. Der Zugriff ist durch
            Row-Level-Security auf dich bzw. deine Gruppen beschränkt.
          </p>
          <p className="mt-2">
            Funde, die du freiwillig im öffentlichen Katalog veröffentlichst, sind für alle sichtbar (ohne Fotos)
            und können jederzeit zurückgezogen werden (Einwilligung, Art. 6 Abs. 1 lit. a DSGVO).
          </p>
        </S>

        <S title="5. Optionale Dienste, die nur bei Nutzung geladen werden">
          <ul className="list-disc pl-5 space-y-1">
            <li><b>Karten:</b> Kartenkacheln von OpenStreetMap (OpenStreetMap Foundation, Großbritannien). Beim Anzeigen einer Karte erhält der Kachelserver deine IP-Adresse und den Kartenausschnitt.</li>
            <li><b>Bild-Zoom und 3D-Modelle:</b> Programmbibliotheken von cdnjs (Cloudflare, USA) und unpkg (Cloudflare, USA), nur wenn du diese Ansichten öffnest.</li>
            <li><b>Texterkennung (OCR):</b> Programm- und Sprachdateien für Tesseract werden beim ersten Einsatz aus dem Internet geladen und danach lokal gespeichert.</li>
            <li><b>Epochen-Abgleich:</b> Bei einer Suche wird der Suchbegriff an iDAI.chronontology (Deutsches Archäologisches Institut, Berlin) gesendet.</li>
            <li><b>Cloud-KI (standardmäßig aus):</b> Nur wenn du sie in den Einstellungen einschaltest, werden die jeweilige Anfrage und ggf. ein Foto über unseren Server an Google (Gemini API, Google Ireland Ltd. / Google LLC, USA) gesendet, um eine Antwort zu erzeugen. Bitte keine personenbezogenen Daten eingeben. Die On-Device-KI läuft dagegen vollständig in deinem Browser.</li>
            <li><b>Feedback:</b> Wenn du Feedback sendest, wird der Text gespeichert und als Benachrichtigung per E-Mail über den Dienst Resend (Resend, Inc., USA) an mich weitergeleitet.</li>
          </ul>
          <p className="mt-2">
            Rechtsgrundlage ist jeweils Art. 6 Abs. 1 lit. b bzw. f DSGVO (Bereitstellung der von dir aufgerufenen Funktion),
            bei der Cloud-KI deine Einwilligung durch Einschalten (Art. 6 Abs. 1 lit. a DSGVO), die du jederzeit durch
            Ausschalten widerrufen kannst. Übermittlungen in die USA stützen sich auf das EU-US Data Privacy Framework
            bzw. EU-Standardvertragsklauseln.
          </p>
        </S>

        <S title="6. Keine Werbung, kein Tracking">
          <p>ARDOC setzt keine Werbe- oder Tracking-Cookies und keine Analyse-Dienste ein.</p>
        </S>

        <S title="7. Speicherdauer">
          <p>
            Konto- und Cloud-Daten speichern wir, solange dein Konto besteht. Bei Löschung des Kontos werden alle
            zugehörigen Cloud-Daten entfernt. Feedback wird gelöscht, sobald es bearbeitet ist.
          </p>
        </S>

        <S title="8. Kinder">
          <p>
            ARDOC wird auch von Kindern genutzt. Für ein Konto ist bei Kindern unter 16 Jahren die Zustimmung der
            Erziehungsberechtigten erforderlich. Der Demo-Modus funktioniert ohne Konto und ohne Übertragung von
            Grabungsdaten.
          </p>
        </S>

        <S title="9. Deine Rechte">
          <p>
            Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung,
            Datenübertragbarkeit und Widerspruch (Art. 15–21 DSGVO) sowie auf Widerruf erteilter Einwilligungen.
            In den Einstellungen kannst du deine Daten exportieren und dein Konto samt aller Daten löschen; sonst genügt
            eine E-Mail an <a className="underline" href="mailto:farndt691@gmail.com">farndt691@gmail.com</a>.
            Du kannst dich bei einer Datenschutz-Aufsichtsbehörde beschweren, z. B. beim Landesbeauftragten für den
            Datenschutz und die Informationsfreiheit Baden-Württemberg, Lautenschlagerstraße 20, 70173 Stuttgart.
          </p>
          <p className="text-xs text-stein/50 mt-3">Stand: Oktober 2026</p>
        </S>

        <div className="pt-4 border-t border-sand-200">
          <a href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta hover:text-terracotta-700">
            Zurück zu ARDOC <ArrowRight size={15} />
          </a>
        </div>
      </main>
    </div>
  );
}
