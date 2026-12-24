# Streamer-Hilfen (streamer helpers)

[🇩🇪 Deutsch](README.md) · 🇬🇧 English

Small helpers for Twitch streams with OBS by [Areadox Gaming](https://areadox.de/en/). Everything is free of charge and open source.

> The dock, settings pages and Chat Collection are available in German and English. They follow your browser or Windows language; you can change it under **Sprache / Language**. The texts shown on stream are German by default and can be changed in the settings. The address you copy from the English dock ends in `?sprache=en`, which makes the fixed texts of the overlay English too. The folders `streambot-server`, `obs-plugin` and `streamdeck-plugin` are the old version and German only; the bilingual version is [Simulat-Streamer](https://github.com/areadox/simulat-streamer/blob/main/README.en.md).

## Getting started without any extra program

**Alerts, chat, shoutout, VIP welcome, promotion and end credits** run in OBS alone. You need no server and no Streamer.bot, just this download and a Twitch login.

**[Download Streamer-Hilfen (ZIP)](https://github.com/areadox/streamer-hilfen/releases/download/streamer-hilfen/streamer-hilfen.zip)**

1. Unpack the ZIP and put the folder where it is to stay. OBS remembers the location.
2. Double-click `index.html` in the folder and click **Copy address** there.
3. In OBS, open **Docks → Custom Browser Docks**, enter `Streamer-Hilfen` as the name and the copied address as the URL, and click **Apply**.
4. In the new dock, click **Sign in with Twitch** and confirm the code shown at [twitch.tv/activate](https://www.twitch.tv/activate), in the browser or on your phone.
5. For the overlay you want, click **Copy address** and paste it as the URL of a new **Browser** source in OBS (width 1920, height 1080). **Local file** and *Shutdown source when not visible* stay off.
6. Click **Test** in the dock. Under **Configure** you change texts, colours, images and sounds.

Good to know:

- Login, settings, images and sounds are stored in the browser storage of OBS on your PC, not in the folder. The overlays talk directly to Twitch. If you delete the browser data of OBS, you have to sign in and configure everything again.
- **New version:** unpack the ZIP over the old folder and refresh the sources in OBS. Your settings are kept.
- The login renews itself. Only if OBS has not been running for more than 30 days do you sign in again in the dock.
- Chat messages come from your own Twitch account.
- Counting takes place as long as OBS is open with at least one overlay or the dock. The end credits therefore only know what has happened since then.
- If **Shoutout** or **Credits** is to react to a particular scene, set the *Page permissions* in the properties of the browser source to **Read access to user information**.
- This only works with Twitch. YouTube, Kick and donations need the server.

**With Streamer.bot:** If you append `?host=127.0.0.1` to the address of an overlay, it connects to the WebSocket server of Streamer.bot instead of Twitch. Sources with *Local file* ticked do this by themselves as before.

## All folders

| Folder | What it does | Runs on its own? |
|---|---|---|
| [`alert-overlay`](alert-overlay/README.en.md) | Alerts for follows, subs, gift subs, bits and raids in cyberpunk style – with settings page, live preview, your own sounds and your own alerts | yes, OBS only |
| [`shoutout-overlay`](shoutout-overlay/README.en.md) | Shoutout card with profile picture in OBS, triggered via `!so`, on raids or when befriended streamers chat | yes, OBS only |
| [`vip-overlay`](vip-overlay/README.en.md) | Welcomes VIPs at their first chat message in the stream with profile picture, crown and their own sound | yes, OBS only |
| [`abspann-overlay`](abspann-overlay/README.en.md) | Transparent end credits with all followers, subscriptions, bits, raids, donations and chatters since the start of the stream | yes, OBS only |
| [`werbe-overlay`](werbe-overlay/README.en.md) | Promotional inserts for GitHub, Discord, website & co. – rotating automatically or by chat command, with settings page and live preview | yes, OBS only |
| [`chat-collection`](chat-collection/README.en.md) | Collecting game for Twitch chat (e.g. `!eumel`) with chest animation in OBS, as a standalone program or OBS plugin, without Streamer.bot | yes, separate program |
| [`sound-overlay`](sound-overlay/README.en.md) | Plays sounds from Streambot server actions as a browser source in OBS | no, needs the server |
| [`roulette-overlay`](roulette-overlay/README.en.md) | Roulette wheel with your own fields: spins after a countdown and shows the drawn field in large type | no, needs the server |
| [`zaehler-overlay`](zaehler-overlay/README.en.md) | Counters for viewers, followers, subs, bits, donations and more, added up across Twitch, YouTube and Kick | no, needs the server |
| [`chat-overlay`](chat-overlay/README.en.md) | Chat from Twitch, YouTube and Kick in one shared window, with emotes and Super Chats | yes, OBS only |
| [`soundboard-overlay`](soundboard-overlay/README.en.md) | Soundboard for the Streambot server: sounds with picture, GIF or video via button, chat command or channel points | no, needs the server |
| [`subathon-overlay`](subathon-overlay/README.en.md) | The subathon timer from the [Subathon-Tool](https://github.com/areadox/Subathon-Tool) as an overlay for the Streambot server, with control dock | no, needs the server |
| [`streambot-server`](streambot-server) | Own re-creation of Streamer.bot in Rust that runs as a server without Windows (e.g. in a Linux VM), with web interface and Streamer.bot-compatible WebSocket for the overlays | is the server |
| [`obs-plugin`](obs-plugin) | OBS plugin "Streambot Multistream": sends video and several audio tracks over one connection to the Streambot server, which distributes them to Twitch, YouTube and Kick | no, needs the server |
| [`streamdeck-plugin`](streamdeck-plugin) | Stream Deck plugin "Streambot": run actions, start/stop and test the multistream, set title/game/tags | no, needs the server |

The subathon timer is available without a server as the separate [Subathon-Tool](https://github.com/areadox/Subathon-Tool).

## With a server: Simulat-Streamer

If you want more (YouTube and Kick, multistream, soundboard, roulette, counters, your own actions), use the server. Together with the OBS plugin and the Stream Deck plugin, it is developed further under the name **Simulat-Streamer** in [areadox/simulat-streamer](https://github.com/areadox/simulat-streamer/blob/main/README.en.md) and brings its own version of the overlays, which you install there with one click. `streambot-server`, `obs-plugin` and `streamdeck-plugin` stay here as they were on 24 December 2026. Existing installations switch over by themselves if you run `update` twice in a row.

## Your own version

For your own version: fork the repo, create an application with the client type *Public* at [dev.twitch.tv](https://dev.twitch.tv/console/apps) (`http://localhost` is sufficient as the redirect URL) and enter its client ID in [`twitch/direkt.js`](twitch/direkt.js). A client secret is not needed and does not belong in the repo. `./paket.sh` builds the ZIP file. After changing the JSON files of the overlays, run `./paket.sh --nur-vorgaben` once.

## More streaming tools by areadox

Each of these tools has its own repo with ready-made downloads:

- [Subathon-Tool](https://github.com/areadox/Subathon-Tool): subathon timer for OBS and Streamer.bot
- [CyberGiveaway](https://github.com/areadox/giveaway_tool): giveaway tool with OBS overlay
- [ChatGameOverlay](https://github.com/areadox/ChatGameOverlay): Twitch chat always on top of your game
- [Jellyfin Stream Music](https://github.com/areadox/jellyfin_overlay): music from your own Jellyfin server with now-playing overlay
- [Kanalwache](https://github.com/areadox/Kanalwache): starts watching automatically as soon as your favourite channels go live
- [areadox-blur](https://github.com/areadox/areadox-blur): blur plugin for OBS

## Support

If the overlays help you, I'd appreciate a coffee: [ko-fi.com/areadox](https://ko-fi.com/areadox) – voluntary, no strings attached.

## Licence

Copyright (C) 2026 areadox

Streamer-Hilfen is free software: you may redistribute and modify it under the terms of the **GNU General Public License, version 3** or (at your option) any later version – also commercially. Anyone who distributes a modified version must also publish its source code under the GPL. It is provided without any warranty. You can find the full text in [LICENSE](LICENSE).
