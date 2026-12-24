# Chat

[🇩🇪 Deutsch](README.md) · 🇬🇧 English

> The labels in this guide are those of the English interface of [Simulat-Streamer](https://github.com/areadox/simulat-streamer/blob/main/README.en.md), under which name the Streambot server is developed further. The old version in this repo is German only.

Shows the chat from Twitch, YouTube and Kick in one shared window, with emotes, role badges and Super Chats.

| File | Purpose |
|---|---|
| `chat.html` | the overlay (OBS browser source 1920 × 1080) |
| `einstellungen.json` | position, size, appearance, what is shown |

> **Without a server:** Chat also runs in OBS alone, with just a Twitch sign-in. [Download Streamer-Hilfen and set up the dock](../README.en.md#getting-started-without-any-extra-program), then copy the address, test and configure it there under *Chat*. Only the Twitch chat is shown in this case. The rest of this guide describes how it works with the Streambot server.

## Streambot server

1. In the **Overlays** tab, click **Install** next to *Chat*.
2. Under **Settings**, choose position, size and appearance.
3. You connect YouTube and Kick in the **Multistream** tab. How the Kick chat reaches the server is explained in the help wiki under *Chat from YouTube and Kick*.

Deleted messages and messages from banned viewers also disappear from the overlay. Exception: single deleted messages on Kick, because Kick does not report them.

Emotes from Twitch and Kick come straight from the platform. With *7TV, BetterTTV und FrankerFaceZ* switched on, the overlay asks these services for the emotes of your Twitch channel (only the channel ID is transmitted). YouTube only supplies custom channel emojis as text.

## URL parameters

`?position=oben-rechts` (top right) · `?test=1` shows sample messages · `?debug=1` shows the connection status.
