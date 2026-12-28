# Chat Collection

[🇩🇪 Deutsch](README.md) · 🇬🇧 English

Collecting game for Twitch chat. Viewers type a command (preset: `!eumel`) and draw a random collectible. Rare items come up less often, and some are "shiny". Every draw appears as an animation in OBS and goes into the viewer's collection. It grew out of the "Eumel Collection", which previously ran in StreamElements.

> Interface, help and setup are available in German and English. The program follows your Windows language; you can change it in the program under *Settings → Sprache / Language*. The game template and the default chat texts are German and can be changed freely.

![Preview](vorschau.jpg)

There are two editions with the same features. Use only one of them at a time.

| Edition | What it is |
|---|---|
| **Program** (`ChatCollection-x.zip`) | standalone Windows program with its own window, works with every OBS version |
| **OBS plugin** (`ChatCollection-OBS-Plugin-x.zip`) | starts and ends with OBS, menu entries under *Tools*, dock is created automatically. Needs **OBS 33 or newer** |

The ready-made downloads are under [Releases](https://github.com/areadox/streamer-hilfen/releases).

## Features

- Fully configurable game: rarities with weights, items with your own images, commands, chat texts with placeholders, shiny chance, cooldown per viewer
- Animation with a chest (built-in or your own animation as WebM/GIF/PNG), effects, fade-out style, position and size
- Fonts, sizes and colours for all texts; texts adapt automatically
- Optional replies in chat via a bot account or your own account
- Optionally connected to the [Simulat-Streamer server](https://github.com/areadox/simulat-streamer): replies without a token, YouTube and Kick can play too, draws through channel points, your own actions on draws, change the settings on the server under *Services → Chat-Collection* (0.0.14 and later)
- Dock for OBS with test draw, status, removing the card and reloading the overlay
- Built-in help with search (button "❓ Help")
- Reads the chat without a login; no Streamer.bot or StreamElements needed

## Installation

**Setup (recommended):** Start `ChatCollection-Setup-x.exe` from the [Releases](https://github.com/areadox/streamer-hilfen/releases) and choose what you want: the program, the OBS plugin (OBS 33+) or both. The setup creates start menu entries, clears away old plugin versions in the OBS folder and can be removed via the Windows settings. Program and plugin share your data in `%APPDATA%\ChatCollection`, which is kept on uninstallation.

The zips work without installation:

**Program:** Unpack the zip into a permanent folder and start `ChatCollection.exe`. On first start it downloads WebView2 from Microsoft once.

**OBS plugin:** Close OBS, run `Installieren.cmd` (confirm the admin prompt), start OBS. The plugin is placed in the new plugin location of OBS (`C:\ProgramData\obs-studio\plugins\chat-collection`), your data in `%APPDATA%\ChatCollection`.

Then create a browser source `http://127.0.0.1:3456/overlay` with 1920 × 1080 in OBS (in the plugin via *Tools → Chat Collection: Insert overlay source*). Everything else is in the help in the program.

## Structure

| File / folder | Purpose |
|---|---|
| `server.js` | Server without dependencies (Node.js 22): Twitch chat via IRC, game, settings, overlay via server-sent events |
| `public/overlay.html` | OBS browser source with the animation |
| `public/dock.html` | Controls, as an OBS dock (`/dock`) and in the program window (`/app`) |
| `public/hilfe.html`, `public/hilfe.en.html` | Help in German and English (`/hilfe`) |
| `public/sprache.js` | English version of the dock and program window, translated in the browser |
| `startprogramm/` | `ChatCollection.exe`: small Windows window (C#, WebView2), starts the server |
| `obs-plugin/` | OBS plugin in C without Qt, starts the server with OBS |
| `installer/` | Setup (NSIS) with a choice of program / OBS plugin |
| `pakete/` | LIESMICH/README files and `Installieren.cmd` for the zips |

To try it out without a Windows build, `node server.js` is enough; then open `http://127.0.0.1:3456/app` in the browser.

## Publishing a new version

The workflow [`.github/workflows/chat-collection.yml`](../.github/workflows/chat-collection.yml) builds everything automatically on Linux (server.exe, ChatCollection.exe, plugin, zips and setup) and attaches the files to the release:

- Create a release with the tag `chat-collection-v0.0.11` (or `Chat-Collection-0.0.11`), or just push the tag. The version number comes from the tag.
- Or start it by hand under *Actions → Chat Collection Release → Run workflow*. If the release already exists, the files are replaced there.

## Building by hand

- **server.exe** (Node single executable): `node --experimental-sea-config sea-config.json`, then copy `node.exe` (Windows x64, v22) and insert the blob with `npx postject server.exe NODE_SEA_BLOB sea-prep.blob --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2`. Optionally set the PE subsystem to GUI so that no console window opens.
- **ChatCollection.exe**: `csc` or `mcs` with `-target:winexe -win32icon:icon.ico` and references to `System.Windows.Forms`, `System.Drawing`, `System.IO.Compression`, `System.IO.Compression.FileSystem`.
- **chat-collection.dll**: with mingw-w64 against the headers of OBS 33 (`libobs`, `frontend/api`). The import libraries are created via `dlltool -d obs.def` and `dlltool -d obs-frontend-api.def`.

Finished packages: program = `ChatCollection.exe` + `programm\server.exe`. Plugin = `plugins\chat-collection\chat-collection.dll` + `plugins\chat-collection\data\` (`ChatCollection.exe`, `programm\server.exe`) + `Installieren.cmd`.
