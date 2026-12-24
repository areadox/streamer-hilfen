# Streamer-Hilfen

🇩🇪 Deutsch · [🇬🇧 English](README.en.md)

Kleine Helfer für Twitch-Streams mit OBS von [Areadox Gaming](https://areadox.de). Alles ist kostenlos und quelloffen.

> Dock, Einstellungsseiten und Chat Collection gibt es auf Deutsch und Englisch. Sie richten sich nach der Browser- oder Windows-Sprache; umstellen lässt es sich unter **Sprache / Language**. Die Einblendungen im Stream sind deutsch, außer die Adresse des Overlays endet auf `?sprache=en`. Die Ordner `streambot-server`, `obs-plugin` und `streamdeck-plugin` sind der alte, nur deutsche Stand; zweisprachig weiter geht es mit [Simulat-Streamer](https://github.com/areadox/simulat-streamer).

## Ohne Zusatzprogramm loslegen

**Alerts, Chat, Shoutout, VIP-Begrüßung, Werbung und Abspann** laufen allein in OBS. Du brauchst keinen Server und kein Streamer.bot, nur diesen Download und eine Anmeldung bei Twitch.

**[Streamer-Hilfen herunterladen (ZIP)](https://github.com/areadox/streamer-hilfen/releases/download/streamer-hilfen/streamer-hilfen.zip)**

1. ZIP entpacken und den Ordner dorthin legen, wo er bleiben soll. OBS merkt sich den Platz.
2. `index.html` aus dem Ordner doppelklicken und dort auf **Adresse kopieren** klicken.
3. In OBS **Docks → Benutzerdefinierte Browser-Docks** öffnen, als Namen `Streamer-Hilfen` und als URL die kopierte Adresse eintragen und auf **Anwenden** klicken.
4. Im neuen Dock auf **Mit Twitch anmelden** klicken und den angezeigten Code auf [twitch.tv/activate](https://www.twitch.tv/activate) bestätigen, im Browser oder am Handy.
5. Beim gewünschten Overlay auf **Adresse kopieren** klicken und sie in OBS bei einer neuen Quelle **Browser** als URL einfügen (Breite 1920, Höhe 1080). **Lokale Datei** und *Quelle herunterfahren, wenn nicht sichtbar* bleiben aus.
6. Im Dock auf **Testen** klicken. Unter **Einstellen** änderst du Texte, Farben, Bilder und Sounds.

Gut zu wissen:

- Anmeldung, Einstellungen, Bilder und Sounds liegen im Browserspeicher von OBS auf deinem PC, nicht im Ordner. Die Overlays sprechen direkt mit Twitch. Wer die Browserdaten von OBS löscht, muss sich neu anmelden und neu einstellen.
- **Neue Version:** ZIP über den alten Ordner entpacken und in OBS die Quellen aktualisieren. Deine Einstellungen bleiben.
- Die Anmeldung erneuert sich von selbst. Nur wenn OBS länger als 30 Tage nicht lief, meldest du dich im Dock neu an.
- Chatnachrichten kommen von deinem eigenen Twitch-Konto.
- Gezählt wird, solange OBS mit mindestens einem Overlay oder dem Dock offen ist. Der Abspann kennt also nur, was seitdem passiert ist.
- Soll **Shoutout** oder **Abspann** auf eine bestimmte Szene reagieren, stell in den Eigenschaften der Browserquelle die *Seitenberechtigungen* auf **Lesezugriff auf Benutzerinformationen**.
- Das geht nur mit Twitch. YouTube, Kick und Spenden brauchen den Server.

**Mit Streamer.bot:** Hängst du `?host=127.0.0.1` an die Adresse eines Overlays, verbindet es sich mit dem WebSocket-Server von Streamer.bot statt mit Twitch. Quellen mit dem Häkchen *Lokale Datei* tun das wie bisher von selbst.

## Alle Ordner

| Ordner | Was es macht | Läuft allein? |
|---|---|---|
| [`alert-overlay`](alert-overlay) | Alerts für Follows, Subs, Gift-Subs, Bits und Raids im Cyberpunk-Stil – mit Einstellseite, Live-Vorschau, eigenen Sounds und eigenen Alerts | ja, nur OBS |
| [`shoutout-overlay`](shoutout-overlay) | Shoutout-Karte mit Profilbild in OBS, ausgelöst über `!so`, bei Raids oder wenn befreundete Streamer chatten | ja, nur OBS |
| [`vip-overlay`](vip-overlay) | Begrüßt VIPs bei ihrer ersten Chatnachricht im Stream mit Profilbild, Krone und eigenem Sound | ja, nur OBS |
| [`abspann-overlay`](abspann-overlay) | Durchsichtiger Abspann mit allen Followern, Abos, Bits, Raids, Spenden und Chattern seit Streamstart | ja, nur OBS |
| [`werbe-overlay`](werbe-overlay) | Werbe-Einblendungen für GitHub, Discord, Website & Co. – automatisch im Wechsel oder per Chatbefehl, mit Einstellseite und Live-Vorschau | ja, nur OBS |
| [`chat-collection`](chat-collection) | Sammelspiel für den Twitch-Chat (z. B. `!eumel`) mit Truhen-Animation in OBS, als eigenes Programm oder OBS-Plugin, ohne Streamer.bot | ja, eigenes Programm |
| [`sound-overlay`](sound-overlay) | Spielt Sounds aus Actions des Streambot-Servers als Browserquelle in OBS ab | nein, braucht den Server |
| [`roulette-overlay`](roulette-overlay) | Roulette-Rad mit eigenen Feldern: dreht sich nach einem Countdown und zeigt das gezogene Feld groß an | nein, braucht den Server |
| [`zaehler-overlay`](zaehler-overlay) | Zähler für Zuschauer, Follower, Subs, Bits, Spenden und mehr, zusammengezählt über Twitch, YouTube und Kick | nein, braucht den Server |
| [`chat-overlay`](chat-overlay) | Chat von Twitch, YouTube und Kick in einem gemeinsamen Fenster, mit Emotes und Super Chats | ja, nur OBS |
| [`soundboard-overlay`](soundboard-overlay) | Soundboard für den Streambot-Server: Sounds mit Bild, GIF oder Video per Knopf, Chatbefehl oder Kanalpunkte | nein, braucht den Server |
| [`subathon-overlay`](subathon-overlay) | Der Subathon-Timer aus dem [Subathon-Tool](https://github.com/areadox/Subathon-Tool) als Overlay für den Streambot-Server, mit Steuer-Dock | nein, braucht den Server |
| [`streambot-server`](streambot-server) | Eigener Nachbau von Streamer.bot in Rust, der ohne Windows als Server läuft (z. B. in einer Linux-VM), mit Weboberfläche und Streamer.bot-kompatiblem WebSocket für die Overlays | ist der Server |
| [`obs-plugin`](obs-plugin) | OBS-Plugin „Streambot Multistream“: schickt Bild und mehrere Tonspuren über eine Verbindung an den Streambot-Server, der an Twitch, YouTube und Kick verteilt | nein, braucht den Server |
| [`streamdeck-plugin`](streamdeck-plugin) | Stream-Deck-Plugin „Streambot“: Actions ausführen, Multistream starten/stoppen und testen, Titel/Spiel/Tags setzen | nein, braucht den Server |

Den Subathon-Timer gibt es ohne Server als eigenes [Subathon-Tool](https://github.com/areadox/Subathon-Tool).

## Mit Server: Simulat-Streamer

Wer mehr will (YouTube und Kick, Multistream, Soundboard, Roulette, Zähler, eigene Actions), nimmt den Server. Er wird mit dem OBS-Plugin und dem Stream-Deck-Plugin unter dem Namen **Simulat-Streamer** in [areadox/simulat-streamer](https://github.com/areadox/simulat-streamer) weiterentwickelt und bringt seine eigene Fassung der Overlays mit, die du dort mit einem Klick installierst. `streambot-server`, `obs-plugin` und `streamdeck-plugin` bleiben hier auf dem Stand vom 24.12.2026. Vorhandene Installationen wechseln von selbst, wenn du zweimal hintereinander `update` ausführst.

## Eigene Fassung

Für eine eigene Fassung: Repo forken, unter [dev.twitch.tv](https://dev.twitch.tv/console/apps) eine Anwendung mit Client-Typ *Öffentlich* anlegen (als Weiterleitungs-URL reicht `http://localhost`) und ihre Client-ID in [`twitch/direkt.js`](twitch/direkt.js) eintragen. Ein Client-Secret wird nicht gebraucht und gehört nicht ins Repo. `./paket.sh` baut die ZIP-Datei. Nach Änderungen an den JSON-Dateien der Overlays einmal `./paket.sh --nur-vorgaben` ausführen.

## Weitere Streaming-Tools von areadox

Diese Tools haben jeweils ein eigenes Repo mit fertigen Downloads:

- [Subathon-Tool](https://github.com/areadox/Subathon-Tool): Subathon-Timer für OBS und Streamer.bot
- [CyberGiveaway](https://github.com/areadox/giveaway_tool): Giveaway-Tool mit OBS-Overlay
- [ChatGameOverlay](https://github.com/areadox/ChatGameOverlay): Twitch-Chat immer im Vordergrund über dem Spiel
- [Jellyfin Stream Music](https://github.com/areadox/jellyfin_overlay): Musik vom eigenen Jellyfin-Server mit Now-Playing-Overlay
- [Kanalwache](https://github.com/areadox/Kanalwache): schaut automatisch zu, sobald deine Lieblingskanäle live gehen
- [areadox-blur](https://github.com/areadox/areadox-blur): Weichzeichner-Plugin für OBS

## Unterstützen

Wenn dir die Overlays helfen, freue ich mich über einen Kaffee: [ko-fi.com/areadox](https://ko-fi.com/areadox) – freiwillig und ohne Gegenleistung.

## Lizenz

Copyright (C) 2026 areadox

Die Streamer-Hilfen sind freie Software: Sie dürfen sie unter den Bedingungen der **GNU General Public License, Version 3** oder (nach Ihrer Wahl) jeder späteren Version weitergeben und verändern – auch gewerblich. Wer eine veränderte Version weitergibt, muss deren Quellcode ebenfalls unter der GPL offenlegen. Sie werden ohne jede Gewährleistung bereitgestellt. Den vollständigen Text finden Sie in [LICENSE](LICENSE).
