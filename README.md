# $koolZZ HS (React + TypeScript + Express + Firebase)

**$koolZZ HS** ist ein digitales Schul- & Lernbetriebssystem für Schule, Ausbildung und Pflegefachausbildung (CE-Lernfelder), neu aufgebaut als moderne React-Webanwendung mit Express-Backend, Gemini-KI-Studio und Firebase Cloud Sync.

## Crew-Rollen & OS-Bereiche

- **Joint (Bone Cone)** – Tablet / Hauptoberfläche (`Home`) mit interaktivem 3D-Crew-Companion (2nd-Layer-Overlay), vorbereitet für kommende Watch-Anweisungen.
- **Klinge (Edge)** – Übernimmt den kompletten **Lernworkspace** (`CE-Ordner`, `Dateimanager`, `Pflegias Bibliothek`, `Planer`, `KI & Lernen`, `Rechner`).
- **Ratte (Klick Mouse)** – Smartwatch-Lead (`Uhr`) mit identischen 3D-Animationen der Haupt-App, vorbereitet für kommende Handy-Anweisungen.
- **Shankzz** – Allgemeine interne KI von `$koolZZ HS` (Gemini Tutor, Scanner, Karten & Slides), Smartwatch-Co-Companion mit denselben 3D-Animationen sowie automatischer **Hauptapp-OS-Umbau & Rechte-Aktivierung** (`Kamera`, `Audio`, `Mitteilungen`, `Zwischenablage`).
- **Bong (Blub)** – Verknüpfung von **Gmail & WhatsApp** (`Handy` Companion, Mitteilungs-Center, Schulmodus-Filter & Handy-PDF-Scan-Brücke).

## Funktionen

- **Authentifizierung & Cloud Sync**: Optionale Google-Anmeldung über Firebase Auth (`signInWithPopup`) mit Echtzeit-Synchronisation in Cloud Firestore (`/users/{uid}/...`) sowie lokalem Fallback im Browser.
- **Schutz & Lebenszyklus**: 6-stellige PBKDF2-SHA256-PIN (inkl. App-Test-Bypass `123123`), Bootcheck mit automatischer Shankzz-OS-Rechteaktivierung, Schulmodus mit PIN-Sperre und Sperr-/Outro-Ansicht.
- **Lernworkspace**: CE-Ringordner-Editor mit Textmarker & PDF-Export (`jsPDF`), Dateimanager, Pflegias-Fachbibliothek, Stundenplan-Wochenplaner, Pflegerechner und KI-Studio (Streaming-Tutor, Arbeitsblatt-Scanner, 5-Folien `.pptx` Export via `JSZip`, 3D-Lernkarten).
- **Begleitgeräte**: Handy-App (Bong Gmail/WhatsApp & PDF-Scan) und runde Smartwatch-App (Ratte & Shankzz mit 3D-Animationen, Pomodoro-Timer, Spickzettel & Tarnmodus).
- **Designsystem**: 11 Pearl-, Smoked-Glass- und Neon-Smoke-Themes (ohne Dunkelblau) mit konfigurierbarem Aura-Nebel.

## Skripte

- `npm run dev` — Startet den Express + Vite Dev-Server auf Port `3000`
- `npm run build` — Erstellt das Produktions-Bundle (`dist/`)
- `npm run lint` — Prüft TypeScript, React Hooks und Code-Qualität
