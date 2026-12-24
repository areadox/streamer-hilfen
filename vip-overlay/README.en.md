# VIP welcome

[🇩🇪 Deutsch](README.md) · 🇬🇧 English

> The labels in this guide are those of the English interface of [Simulat-Streamer](https://github.com/areadox/simulat-streamer/blob/main/README.en.md), under which name the Streambot server is developed further. The old version in this repo is German only.

Welcomes VIPs at their first chat message in the stream with a golden card: profile picture with a crown, name, your own text and, if you like, their first message. Plus a sound (a separate one per VIP or a default sound) and a chat message.

| File | Purpose |
|---|---|
| `vip.html` | the overlay (OBS browser source) |
| `einstellungen.json` | texts, group, chat message, duration, volume, colour |
| `sounds/` | `standard.mp3` and `<loginname>.mp3` |

> **Without a server:** VIP welcome also runs in OBS alone, with just a Twitch sign-in. [Download Streamer-Hilfen and set up the dock](../README.en.md#getting-started-without-any-extra-program), then copy the address, test and configure it there under *VIP welcome*. The rest of this guide describes how it works with the Streambot server.

## Streambot server

1. In the **Overlays** tab, click **Install** next to *VIP welcome*. The action **`VIP Begrüßung`** (trigger *Twitch → First Word*) is created as well.
2. Under **Settings** you choose who is welcomed (VIPs, also mods, also subscribers, plus individual names), the texts, the chat message and the colour. You also upload sounds there and test with a real Twitch name.
3. The overlay is automatically included in "All overlays together". You set position and size there.

Placeholder in heading, text and chat message: `{name}`.

## URL parameters

`?test=1` shows a test card · `?debug=1` shows the connection status · `?farbe=ffd34d` (colour), `?titel=…` (title), `?text=…`, `?dauer=8` (duration), `?lautstaerke=0.8` (volume) override the settings · `?sound=0` switches off the sound.

The overlay listens for broadcasts of the form `{"areadox":"vip","login":"…","name":"…","avatar":"https://…","nachricht":"…"}`.
