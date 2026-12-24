# Streamer-Hilfen

Kleine Helfer für Twitch-Streams mit OBS von [Areadox Gaming](https://areadox.de). Alles ist kostenlos und quelloffen.

## Ohne Zusatzprogramm loslegen

**Alerts, Chat, Shoutout, VIP-Begrüßung, Werbung und Abspann** laufen allein in OBS. Du brauchst keinen Server, kein Streamer.bot und keinen Download, nur eine einmalige Anmeldung bei Twitch.

1. In OBS **Docks → Benutzerdefinierte Browser-Docks** öffnen, als Namen `Streamer-Hilfen` und als Adresse `https://areadox.github.io/streamer-hilfen/` eintragen und auf **Anwenden** klicken.
2. Im neuen Dock auf **Mit Twitch anmelden** klicken.
3. Beim gewünschten Overlay auf **Adresse kopieren** klicken und die Adresse in OBS als neue Quelle **Browser** einfügen (Breite 1920, Höhe 1080). *Quelle herunterfahren, wenn nicht sichtbar* bleibt aus.
4. Im Dock auf **Testen** klicken. Unter **Einstellen** änderst du Texte, Farben, Bilder und Sounds.

Gut zu wissen:

- Anmeldung, Einstellungen, Bilder und Sounds liegen nur in OBS auf deinem PC. Die Overlays sprechen direkt mit Twitch. Wer die Browserdaten von OBS löscht, muss sich neu anmelden und neu einstellen.
- Das Dock und die Overlays müssen im selben OBS laufen. In einem normalen Browser wissen sie nichts voneinander.
- Die Anmeldung läuft bei Twitch nach rund 60 Tagen ab. Das Dock zeigt es an, dann klickst du einmal auf **Mit Twitch anmelden**.
- Chatnachrichten kommen von deinem eigenen Twitch-Konto.
- Gezählt wird, solange OBS mit mindestens einem Overlay oder dem Dock offen ist. Der Abspann kennt also nur, was seitdem passiert ist.
- Soll **Shoutout** oder **Abspann** auf eine bestimmte Szene reagieren, stell in den Eigenschaften der Browserquelle die *Seitenberechtigungen* auf **Lesezugriff auf Benutzerinformationen**.
- Das geht nur mit Twitch. YouTube, Kick und Spenden brauchen den Server.

**Mit Streamer.bot:** Hängst du `?host=127.0.0.1` an die Adresse eines Overlays, verbindet es sich wie früher mit dem WebSocket-Server von Streamer.bot statt mit Twitch.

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

## Selbst betreiben

Das Dock und die Overlays sind einfache Webseiten ohne Bauschritt. Für eine eigene Kopie: Repo forken, GitHub Pages für den Branch `main` einschalten, unter [dev.twitch.tv](https://dev.twitch.tv/console/apps) eine Anwendung (Typ *Öffentlich*) mit deiner Pages-Adresse als Weiterleitungs-URL anlegen und ihre Client-ID in [`twitch/direkt.js`](twitch/direkt.js) eintragen. Ein Client-Secret wird nicht gebraucht und gehört nicht ins Repo.

## Weitere Streaming-Tools von areadox

Diese Tools haben jeweils ein eigenes Repo mit fertigen Downloads:

- [Subathon-Tool](https://github.com/areadox/Subathon-Tool): Subathon-Timer für OBS und Streamer.bot
- [CyberGiveaway](https://github.com/areadox/giveaway_tool): Giveaway-Tool mit OBS-Overlay
- [ChatGameOverlay](https://github.com/areadox/ChatGameOverlay): Twitch-Chat immer im Vordergrund über dem Spiel
- [Jellyfin Stream Music](https://github.com/areadox/jellyfin_overlay): Musik vom eigenen Jellyfin-Server mit Now-Playing-Overlay
- [Kanalwache](https://github.com/areadox/Kanalwache): schaut automatisch zu, sobald deine Lieblingskanäle live gehen
- [areadox-blur](https://github.com/areadox/areadox-blur): Weichzeichner-Plugin für OBS

## Lizenz

Copyright (C) 2026 areadox

Die Streamer-Hilfen sind freie Software: Sie dürfen sie unter den Bedingungen der **GNU General Public License, Version 3** oder (nach Ihrer Wahl) jeder späteren Version weitergeben und verändern – auch gewerblich. Wer eine veränderte Version weitergibt, muss deren Quellcode ebenfalls unter der GPL offenlegen. Sie werden ohne jede Gewährleistung bereitgestellt. Den vollständigen Text finden Sie in [LICENSE](LICENSE).
