# Datenschutzbestimmungen – Agri Nexus

Stand: 9. Dezember 2026

Agri Nexus ist ein inoffizielles Open-Source-Community-Werkzeug und steht in keiner Verbindung zur GIANTS Software GmbH.

## Lokal gespeicherte Daten

Einstellungen und Hof-Profile werden lokal im Anwendungsdatenordner gespeichert. Dazu gehören Pfade, Profilnamen, Notizen, Startoptionen, Mod-Zuweisungen und ausgewählte Savegames. Backups und Screenshots bleiben in den von dir festgelegten lokalen Ordnern.

Agri Nexus liest und verändert für seine Funktionen `gameSettings.xml`, Mods, Savegames, Spiel-Logs und Shader-Caches. Vor Änderungen an `gameSettings.xml` legt es eine Sicherungskopie an.
Savegame-Werte können im Live-&-Werkstatt-Tab bearbeitet werden. Vorher wird der komplette Slot als ZIP gesichert. Controller- und Grafik-Snapshots sowie Screenshot-Kontextdateien werden lokal gespeichert.
Technische Fehler der App werden lokal im App-Protokoll gespeichert. Ein Fehlerbericht enthält dieses Protokoll (mit entfernten Benutzerordnerpfaden und erkannten Zugangsdaten), deine Beschreibung und den von dir gewählten Screenshot oder Videoclip. Agri Nexus erstellt die ZIP-Datei lokal und öffnet GitHub; sie wird erst übertragen, wenn du sie dort selbst anhängst und den Bericht absendest.

## Netzwerkverbindungen

- Server-Prüfungen rufen die jeweiligen GIANTS- bzw. Dedicated-Server-Dienste auf.
- P2P-Sitzungen und RP-Lobbys verwenden PeerJS Cloud (`0.peerjs.com`, HTTPS/WSS über Port 443) zur Signalisierung und standardmäßig Google STUN (`stun.l.google.com:19302`) zur WebRTC-Verbindung. Diese Drittanbieter und Verbindungspartner können Verbindungsmetadaten und IP-Adressen sehen. WebRTC-DataChannels verschlüsseln den direkten Datenverkehr. Der Host muss neue Lobby-Beitritte bestätigen. Teilnehmer teilen in der Lobby ihren Spielernamen, Farm-/Aufgabenstatus und Server-IP/Port. Das Spielpasswort bleibt zunächst beim Host; der Host muss jede einzelne Anfrage bestätigen. Für die Weitergabe an alle Lobby-Mitglieder beim Sitzungsstart ist eine gesonderte Bestätigung nötig.
- P2P-Mod-Sync startet keine Übertragung ohne Bestätigung auf sendendem und empfangendem Gerät. Der Launcher prüft den SHA-256-Hash, ZIP-Pfade, Größe, Eintragszahl und die Mod-Beschreibung. Ein passender Hash schützt vor Übertragungsfehlern, beweist aber nicht, wer die Datei erstellt hat. Mods können Spielcode enthalten; nur Dateien von vertrauenswürdigen Personen annehmen.
- Der Transfer eines vollständigen Profils erfordert eine ausdrückliche Bestätigung durch den sendenden und empfangenden Nutzer. Das Paket kann die Mod-Auswahl und das dem Profil zugeordnete Savegame enthalten. Das empfangene ZIP wird vor dem Import auf Hash, Pfade, Größe und zulässige Inhalte geprüft.
- Im RP-Tab werden virtuelle Kontostände, Arbeitszeiten, Hof-/Maschinenangebote, Lieferscheine, Feldnotizen und Event-Anmeldungen zwischen den Lobbygeräten geteilt. Eine vom Admin eingetragene HTTPS-Quelle für `careerSavegame.xml` wird minütlich abgefragt, solange die RP-Ansicht geöffnet ist; die Antwort wird lokal unter dem Profilordner im Unterordner `agri-nexus-admin` abgelegt.
- Discord Rich Presence sendet den Spielstatus, den aktiven Profilnamen und die Anzahl der aktiven Mods an Discord, wenn die Funktion in den Einstellungen aktiviert ist, Discord läuft und die RPC-Verbindung verfügbar ist. Rich Presence kann in den Einstellungen abgeschaltet werden.
- Der Auto-Updater prüft Releases von GitHub. Downloads werden mit der SHA-512-Prüfsumme aus den Release-Metadaten geprüft; eine Windows-Herausgeber-Signatur wird derzeit nicht vorausgesetzt. Installiert wird erst nach Auswahl der Update-Aktion in der App.
- Der optionale Live-Begleiter startet nur auf Anforderung einen HTTP-Server im lokalen Netzwerk. Geräte mit dem zufälligen Link können Profil- und Savegame-Informationen sehen. Ein kompatibles Telemetrie-Mod kann zusätzliche JSON-Werte an den angezeigten `/api/telemetry`-Endpunkt senden; diese Werte bleiben nur bis zum Beenden des Launchers im Arbeitsspeicher.

Es gibt keine Launcher-Konten, Werbung oder automatische Übermittlung eigener Telemetrie. Der optionale Companion nimmt Telemetrie ausschließlich lokal entgegen. Netzwerkdienste Dritter verarbeiten Verbindungen gemäß ihren eigenen Datenschutzbestimmungen. Die Einstellungen zeigen die externen Dienste auch direkt in der App an.

## Kontakt

Quellcode und Feedback: <https://github.com/AgrarJulian/LS-Launcher>
