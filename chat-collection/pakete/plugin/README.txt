CHAT COLLECTION – OBS PLUGIN {VERSION}
===================================

REQUIREMENT: OBS 33 or newer (Windows, 64-bit). For older OBS versions use the program package.

INSTALLING / UPDATING
1. Close OBS.
2. Double-click "Installieren.cmd" and confirm the admin prompt.
3. Start OBS. Chat Collection now runs automatically with OBS and ends with OBS.

The plugin is in the new plugin location of OBS:
  C:\ProgramData\obs-studio\plugins\chat-collection
An old version in the OBS program folder (C:\Program Files\obs-studio\obs-plugins), which OBS
shows as outdated, is removed automatically by Installieren.cmd. If your OBS is somewhere else,
delete it there by hand: obs-plugins\64bit\chat-collection.dll and data\obs-plugins\chat-collection.
To install by hand, copy the folder "plugins\chat-collection" to
C:\ProgramData\obs-studio\plugins.

YOUR DATA
Settings, collectibles, images and collections are in %APPDATA%\ChatCollection\daten
(type this into the Explorer address bar). An update does not touch them.
Moving from the standalone program: close OBS and copy the folder "daten" from your
ChatCollection folder to %APPDATA%\ChatCollection.

IN OBS
- Tools > "Open Chat Collection": program window with all settings.
- Tools > "Chat Collection: Insert overlay source": creates the browser source
  "Chat Collection Overlay" (1920 x 1080, sound via OBS) in the current scene.
- Tools > "Chat Collection: Help": opens the help (with search).
- Dock: on first start the plugin adds the browser dock "Chat Collection".
  Otherwise by hand: Docks > Custom Browser Docks, URL http://127.0.0.1:3456/dock
- Changing the port: in the program window under Settings; the plugin restarts the server.
  Then update the overlay source and the dock address and reopen the program window.
- Language: in the program window or dock under Settings, "Sprache / Language".

UNINSTALLING
Delete the folder C:\ProgramData\obs-studio\plugins\chat-collection.
Your data in %APPDATA%\ChatCollection is kept.
