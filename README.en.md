# Streamer-Hilfen (streamer helpers)

Small helpers for Twitch streams with OBS and the Streambot server by [Areadox Gaming](https://areadox.de/en/). Everything is free of charge and open source.

> The interfaces and settings pages are currently in German.

| Folder | What it does |
|---|---|
| [`alert-overlay`](alert-overlay) | Alerts for follows, subs, gift subs, bits and raids in cyberpunk style – with settings page, live preview, your own sounds and your own alerts |
| [`shoutout-overlay`](shoutout-overlay) | Shoutout card with profile picture in OBS, triggered via `!so`, on raids or when befriended streamers chat |
| [`vip-overlay`](vip-overlay) | Welcomes VIPs at their first chat message in the stream with profile picture, crown and their own sound |
| [`abspann-overlay`](abspann-overlay) | Transparent end credits with all followers, subscriptions, bits, raids, donations and chatters since the start of the stream |
| [`werbe-overlay`](werbe-overlay) | Promotional inserts for GitHub, Discord, website & co. – rotating automatically or by chat command, with settings page and live preview |
| [`chat-collection`](chat-collection) | Collecting game for Twitch chat (e.g. `!eumel`) with chest animation in OBS, as a standalone program or OBS plugin, without Streamer.bot |
| [`sound-overlay`](sound-overlay) | Plays sounds from Streambot server actions as a browser source in OBS |
| [`roulette-overlay`](roulette-overlay) | Roulette wheel with your own fields: spins after a countdown and shows the drawn field in large type |
| [`zaehler-overlay`](zaehler-overlay) | Counters for viewers, followers, subs, bits, donations and more, added up across Twitch, YouTube and Kick |
| [`chat-overlay`](chat-overlay) | Chat from Twitch, YouTube and Kick in one shared window, with emotes and Super Chats |
| [`soundboard-overlay`](soundboard-overlay) | Soundboard for the Streambot server: sounds with picture, GIF or video via button, chat command or channel points |
| [`subathon-overlay`](subathon-overlay) | The subathon timer from the [Subathon-Tool](https://github.com/areadox/Subathon-Tool) as an overlay for the Streambot server, with control dock |
| [`streambot-server`](streambot-server) | Own re-creation of Streamer.bot in Rust that runs as a server without Windows (e.g. in a Linux VM), with web interface and Streamer.bot-compatible WebSocket for the overlays |
| [`obs-plugin`](obs-plugin) | OBS plugin "Streambot Multistream": sends video and several audio tracks over one connection to the Streambot server, which distributes them to Twitch, YouTube and Kick |
| [`streamdeck-plugin`](streamdeck-plugin) | Stream Deck plugin "Streambot": run actions, start/stop and test the multistream, set title/game/tags |

> **Moved:** Since 24 December 2026, the server, the overlays, the OBS plugin and the Stream Deck plugin have been developed further under the name **Simulat-Streamer** in [areadox/simulat-streamer](https://github.com/areadox/simulat-streamer/blob/main/README.en.md). The folders here stay as they were at the time of the move. Existing installations switch over by themselves with the next `update`. `chat-collection` stays in this repo.

The overlays run with the Streambot server: you install them there with one click in the *Overlays* tab. Each folder has its own guide.

## More streaming tools by areadox

Each of these tools has its own repo with ready-made downloads:

- [Subathon-Tool](https://github.com/areadox/Subathon-Tool): subathon timer for OBS and Streamer.bot
- [CyberGiveaway](https://github.com/areadox/giveaway_tool): giveaway tool with OBS overlay
- [ChatGameOverlay](https://github.com/areadox/ChatGameOverlay): Twitch chat always on top of your game
- [Jellyfin Stream Music](https://github.com/areadox/jellyfin_overlay): music from your own Jellyfin server with now-playing overlay
- [Kanalwache](https://github.com/areadox/Kanalwache): starts watching automatically as soon as your favourite channels go live
- [areadox-blur](https://github.com/areadox/areadox-blur): blur plugin for OBS

## Licence

Copyright (C) 2026 areadox

Streamer-Hilfen is free software: you may redistribute and modify it under the terms of the **GNU General Public License, version 3** or (at your option) any later version – also commercially. Anyone who distributes a modified version must also publish its source code under the GPL. It is provided without any warranty. You can find the full text in [LICENSE](LICENSE).
