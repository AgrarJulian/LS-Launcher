# Sicherheits- und Release-Hinweise

## Updater und Releases

Der Updater lädt GitHub-Releases über HTTPS und prüft die SHA-512-Prüfsumme aus den Update-Metadaten. Eine Windows-Code-Signatur wird in `package.json` ausdrücklich nicht verlangt. Die Prüfsumme schützt vor beschädigten oder veränderten Downloads, ersetzt aber keine Herausgeber-Signatur. Installiert wird erst nach Auswahl der Update-Aktion in der App.

## P2P-Dateien

P2P-Daten werden nur nach Bestätigung übertragen oder angenommen. SHA-256 schützt vor unbemerkter Veränderung während der Übertragung, ist aber keine Aussage darüber, ob der Absender vertrauenswürdig ist. Mods können Spielcode enthalten. Lobby-Beitritte und das Teilen von Spielserver-Passwörtern benötigen eine Freigabe durch den Host.
