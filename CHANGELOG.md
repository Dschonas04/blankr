# Änderungen

## Unveröffentlicht

- Leisten, Menüs, Dialoge, Konto- und Verwaltungsseiten nach dem Design-System des Baukastens: gleiche Abstände, Größen und Knöpfe, Kopf mit Titel und Schließen, Formulare mit höchstens 560 px Breite.
- Konten als Tabelle. „Konto anlegen“ öffnet das Formular erst bei Bedarf.
- Labels, Zustände und Meldungen sind normaler Text mit einem kleinen farbigen Zeichen davor, ohne farbige Schrift und ohne Blasen.
- Auf dem Telefon lagen Dialoge unter den Leisten, „Schließen“ war nicht erreichbar. Behoben.
- Die Anmeldung richtet sich nach dem dunklen Modus des Systems.
- Baukasten 0.14.1.
- Aussehen wie Nexora: warmes Hellgrau, runde Ecken, Akzent schwarz. Auf der Zeichenfläche bleibt die Auswahl blau, damit sie sich von schwarzen Linien abhebt.
- SSO: eigene Keks-Namen je App. Apps auf demselben Host überschrieben sich Sitzung und Rückweg, die Anmeldung endete mit „Die Anmeldung ist abgelaufen“. Einmal neu anmelden nötig.
- Sicherheit: Wird SSO abgeschaltet, gilt keine bestehende SSO-Sitzung mehr.
## 1.1.1: 2026-11-28

### Behoben
- Beschriftungen auf gefüllten Formen waren unsichtbar, weil der Text in der
  Füllfarbe gezeichnet wurde. Er nimmt jetzt Weiß oder Dunkelgrau, je nachdem,
  was auf der Fläche besser zu lesen ist, auch im Eingabefeld.
- Besucher-IP hinter dem Proxy von rechts aus `X-Forwarded-For`,
  `X-Real-IP` wird nicht mehr geglaubt.
- SSO: HTML mit `html.EscapeString`, Rücksprungziel strenger geprüft.
- gorilla/websocket auf d67f418 (GO-2026-6278).

### Geändert
- Neues Logo im Stil von Nexora.
- Bilder und ein kurzer Rundgang in der README.

## 1.1.0: 2026-11-16

### Neu
- **Anmeldung per SSO** (OpenID Connect), einstellbar unter Konto → Anmeldung
  (SSO). Konten werden an das Anbieter-Konto gebunden; neue Konten entstehen
  nur bei offener Registrierung oder über die Freigabeliste.
- Neues App-Logo, auch als Favicon.

### Geändert
- Anmeldeseite überarbeitet, „oder“ vor dem SSO-Knopf.
- React 19.3, Vite 8, Node 26, Alpine 3.24.
- Fertige Container-Images für amd64 und arm64 auf GitHub Packages
  (`ghcr.io/dschonas04/blankr`), siehe README.
- Go 1.27.4.

## 1.0.0: 2026-09-17

Erste Version für den geschäftlichen Einsatz.

### Neu
- **Konten**: Einrichtung (erstes Konto wird Administrator), Anmeldung,
  Registrierung (standardmäßig geschlossen), Passwortänderung, Sperren,
  Rollen Administrator/Nutzer.
- **Eigentum an Boards**: Jeder sieht nur eigene Boards, Administratoren alle.
- **Freigabe-Links** zum Bearbeiten und zum Ansehen, einzeln zurückziehbar;
  Betrachter können nichts ändern.
- **Verwaltung**: Konten anlegen, sperren, Passwort setzen, löschen (Boards
  gehen an den Administrator über); Datensicherung als `tar.gz`.
- **Datenschutz**: Impressum und Datenschutzerklärung (mit Vorlage) in der
  Oberfläche pflegbar und überall verlinkt; Export aller eigenen Daten;
  Konto samt Boards löschen.
- **Sicherheit**: Content-Security-Policy und weitere Sicherheits-Header,
  CSRF-Schutz, Prüfung der WebSocket-Herkunft, Anfragebremse, bcrypt,
  gehashte Sitzungen.
- **Betrieb**: Einstellungen über Umgebungsvariablen, Prometheus-Metriken
  (`BLANKR_METRIKEN=ja`), Versionsangabe unter `/healthz`, Protokoll ohne
  personenbezogene Daten.

### Geändert
- Keine Schrift mehr von Google Fonts; die Oberfläche nutzt Systemschriften.
- Ein Board mit verbundenen Teilnehmern lässt sich löschen; alle werden getrennt.

### Migration von 0.x
- Beim ersten Aufruf nach dem Update richtet jemand das erste Konto ein; alle
  bestehenden Boards gehören danach diesem Konto.
- Alte Links mit `?board=` oder `?room=` geben keinen Zugang mehr. Der
  Eigentümer stellt unter *Teilen* neue Links aus.
