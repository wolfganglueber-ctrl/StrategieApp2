# Projekt
Rundenbasiertes 2D-Strategiespiel (Mittelalter) mit schöner Textur-Grafik. Hexfelder mit verschiedenen Rohstoffen. Über einen Entwicklungsbaum wird eine bessere kleine Armee aufgebaut, Ziel ist die vollständige Eroberung gegnerischer Städte. Gegner sind KI-Spieler mit gut einstellbarer Stärke.

# Tech-Stack und Befehle
- Reines HTML5/CSS/JavaScript (ES-Module), Grafik mit Canvas 2D, kein Framework, keine Abhängigkeiten, kein Build-Schritt nötig.
- Web-App (PWA): `manifest.webmanifest`, Service Worker `sw.js` (Cache-Version bei Änderungen erhöhen), Speicherstand in `localStorage`.
- Node.js 22 nur für Tests, Simulation und Einzeldatei-Build.

| Befehl | Zweck |
| --- | --- |
| `npm start` | Statischer Server auf http://localhost:8080 (alternativ `python3 -m http.server 8080`) |
| `npm test` | `node tools/test.mjs`: erzeugt alle 50 Level und spielt ~90 KI-Partien auf Regelfehler durch (dauert 1–3 Min.) |
| `npm run sim -- 20 4 3 XL` | KI-Balancing: 20 Partien Stufe 4 gegen 3 auf Kartengröße XL |
| `npm run build` | `dist/hexkrone.html`: alles in einer Datei (wird nicht eingecheckt) |
| `npm run build:artifact` | `dist/hexkrone-artifact.html`: Version für das claude.ai-Artefakt |

Spiel-Link (claude.ai-Artefakt, immer DIESEN aktualisieren, nie ein neues anlegen):
**https://claude.ai/artifact/DSHgsarxYi3z7aj65QHMEA**
Aktualisieren: `npm run build:artifact`, dann das Artifact-Tool zuerst mit `action: "read"` und dieser `url` aufrufen,
danach `dist/hexkrone-artifact.html` mit derselben `url` veröffentlichen (ohne `icon`).
Gibt es das Artifact-Tool nicht: `get_artifact` (Version holen), dann `publish_files` mit `slug`, `base_version` und `dist/hexkrone-artifact.html` als `index.html`.

CI: `.github/workflows/test.yml` führt bei jedem Push `node tools/test.mjs` aus.

Aufbau:
- `js/data.js` Einheiten, Gelände, Gebäude, Forschung, Kartengrößen (Balancing)
- `js/game.js` Regeln und Spielzustand (ohne DOM, in Node lauffähig)
- `js/ai.js` Computergegner (Stufen 1–5)
- `js/defense.js` Burgverteidigung, `js/boss.js` + `js/bossart.js` Bosskampf
- `js/god.js` + `js/godart.js` Schutzgott (Freies Spiel)
- `js/mapgen.js` Kartengenerator, `js/levels.js` Kampagne
- `js/render.js` Kamera, Kachel-Puffer, Effekte; `js/art.js` Zeichnungen (Gelände, Städte, Figuren), `js/figimg.js` gerenderte Königreich-Figuren
- `js/main.js` Menüs, Bedienung, Spielablauf; `js/input.js` Touch/Maus
- `tools/` Tests, Simulation, Einzeldatei-Build

# Regeln
- Kleine, abgeschlossene Änderungen, nach jeder Änderung testen.
- Bestehenden Code-Stil beibehalten.
- Die Entwicklung läuft vom Handy aus: Das Repo ist die einzige Wahrheit, nichts bleibt nur lokal.
- **Rückfragen immer als Auswahl:** Fragen an Wolfgang stellen mit dem Auswahl-Dialog (AskUserQuestion), je Frage eine eigene Abfrage mit 2–4 Optionen samt kurzer Erklärung, empfohlene Option zuerst mit „(Empfohlen)“, „Sonstiges“ für freie Antworten kommt automatisch. Vergleiche und Zahlen davor als Tabelle zeigen. Keine offenen Fragen als Fließtext.
- **Erinnerung aufs Handy:** Immer eine Push-Nachricht (PushNotification) schicken, wenn eine Frage an Wolfgang offen ist und ohne Antwort nicht weitergearbeitet werden kann, und wenn eine Aufgabe fertig ist. Kurz, eine Zeile, das Wichtigste zuerst (z. B. „Version 1.10 fertig: …“ oder „Frage: …“).
- **An Neustart erinnern:** Wird der Chatverlauf lang (z. B. nach jeder fertigen Version oder Figurengruppe, spätestens nach mehreren Veröffentlichungen in einer Sitzung), Wolfgang aktiv vorschlagen, `/fertig` und danach in einer neuen Sitzung `/start` zu machen – das spart Nutzungslimit. Den Spiel-Link vor dem Veröffentlichen nicht unnötig komplett lesen (große Ausgabe).
- Lies zu Sitzungsbeginn NOTES.md. Aktualisiere NOTES.md vor Sitzungsende, committe und pushe.
