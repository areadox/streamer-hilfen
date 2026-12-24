CHAT COLLECTION {VERSION} – collecting game for Twitch chat
=======================================================

Viewers use a chat command to draw random items of different rarities
and build up a collection. The Eumel Collection is preset (in German).

START
1. Unpack the folder to a place where it can stay. For an update, copy the contents over the
   old folder (the folder "daten" with your settings and collections is kept).
2. Start ChatCollection.exe. The first time, Windows may warn you:
   "More info" > "Run anyway".
3. The program window "Chat Collection" opens (not a browser).
   On the very first start it downloads the window component WebView2 from Microsoft once
   (nuget.org, approx. 2 MB) to programm\webview2. After that it works without the internet.
4. Closing the window or "Quit" = program off. Starting it again while it is running
   only brings the window to the front.

LANGUAGE: Settings > "Sprache / Language" (automatic, Deutsch, English).

HELP: "❓ Help" at the top right of the program window (also in the OBS dock) – with search.

Rather have it directly in OBS? There is the package "ChatCollection-OBS-Plugin" for that.

SETTING UP OBS (by hand) (the addresses are also in the program, with a copy button)
- Browser source: http://127.0.0.1:3456/overlay   1920 x 1080. Use only ONE overlay source.
  For the sounds in OBS, tick "Control audio via OBS" in the source.
- Dock: Docks > Custom Browser Docks, URL http://127.0.0.1:3456/dock

YOUR OWN CHEST (Animation > Box > "Your own chest")
- Clip 1 "Waiting/shaking": loops while the chest shakes.
- Clip 2 "Opening" (optional): plays once, then the card appears
  (or after x seconds, adjustable).
- Best format: WebM with a transparent background (VP9 + alpha channel), square,
  e.g. 720 x 720. Export it from After Effects, Blender, DaVinci Resolve or with
  ffmpeg: ffmpeg -i chest_%04d.png -c:v libvpx-vp9 -pix_fmt yuva420p chest.webm
  Also possible: animated GIF, PNG/APNG, WEBP or MP4 (without transparency).
- Turn off "Shake additionally" if your clip already contains the shaking.

IN THE PROGRAM
- Test draw (rarity selectable), "Remove card", "Reload overlay".
- Animation: box (built-in chest, your own chest or none), text, size, position, times,
  card background on/off, effects on/off one by one, confetti, card exit.
- Collectibles: edit each one (name, rarity, image), add, delete.
- Game: name, commands, rarities, chat texts, export/import.
- Fonts: font or your own font file, size and colour per text, shadow.
- Settings: port, Twitch channel, cooldown, display time, sounds, language.
- Replies in chat (optional): account name + OAuth token (chat:read, chat:edit).

DATA (folder "daten")
- einstellungen.json (settings), sammlung.json (collections, back up from time to time),
  bilder\ (images), protokoll.txt (log)
- You can delete the old subfolder "fenster" (Edge profile of the previous version).

FOLDER "programm": server.exe (runs invisibly), webview2 (window component).
Source code: https://github.com/areadox/streamer-hilfen/tree/main/chat-collection
