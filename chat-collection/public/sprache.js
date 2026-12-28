/* Englische Fassung von Dock und Programmfenster. dock.html selbst ist deutsch, hier steht das Englische dazu
   (deutsch: englisch, `{}` = eingesetzter Wert); übersetzt wird im Browser, auch Meldungen und Verlauf vom Server.
   Wahl unter „Sprache / Language“, sonst Browsersprache. Die Hilfe hat eine eigene Datei: hilfe.en.html.
   Copyright (C) 2026 areadox – GPL-3.0, siehe LICENSE */
(function () {
  'use strict';
  const EN = {
    // Kopf und Status
    '❓ Hilfe': '❓ Help',
    'Beenden': 'Quit',
    '🎁 Test-Ziehung': '🎁 Test draw',
    'Seltenheit für die Test-Ziehung': 'Rarity for the test draw',
    'Bricht die laufende Animation ab und entfernt die Karte': 'Stops the running animation and removes the card',
    '✖ Karte entfernen': '✖ Remove card',
    'Lädt die Browserquelle in OBS neu': 'Reloads the browser source in OBS',
    '⟳ Overlay neu laden': '⟳ Reload overlay',
    'Chat: {} · antwortet': 'Chat: {} · replying',
    'Chat: {} · nur lesen': 'Chat: {} · read only',
    'Chat: {}': 'Chat: {}',
    'kein Kanal eingestellt': 'no channel set',
    'verbinde …': 'connecting …',
    'verbunden mit #{}': 'connected to #{}',
    'getrennt, neuer Versuch in {} s': 'disconnected, retrying in {} s',
    'Anmeldung fehlgeschlagen': 'sign-in failed',
    'getrennt': 'disconnected',
    'verbunden über den Server mit #{}': 'connected through the server to #{}',
    'verbunden über den Server': 'connected through the server',
    'Server: {}': 'Server: {}',
    'verbunden': 'connected',
    'aus': 'off',
    'Adresse ungültig': 'invalid address',
    'Der Server verlangt ein Passwort': 'the server requires a password',
    'Passwort des Servers stimmt nicht': 'wrong server password',
    'Overlay aktiv ({}) · mehrere offen!': 'Overlay active ({}) · several open!',
    'Overlay aktiv ({})': 'Overlay active ({})',
    'Overlay nicht geöffnet': 'Overlay not open',
    'Programm nicht erreichbar': 'Program not reachable',
    '{} beenden? Overlay und Dock funktionieren dann nicht mehr.': 'Quit {}? The overlay and dock will stop working.',
    'Programm beendet. Du kannst das Fenster schließen.': 'Program closed. You can close this window.',
    'Bitte das Programm neu starten.': 'Please restart the program.',
    'Programm startet neu …': 'Program is restarting …',

    // OBS einrichten
    'OBS einrichten': 'Set up OBS',
    'Browserquelle (1920 x 1080), nur einmal verwenden': 'Browser source (1920 x 1080), use only once',
    'Dock (Docks > Benutzerdefinierte Browser-Docks)': 'Dock (Docks > Custom Browser Docks)',
    'Kopieren': 'Copy',
    'Kopiert ✓': 'Copied ✓',
    'Dieses Fenster offen lassen, solange du streamst. Schließen beendet das Programm. Daten:': 'Keep this window open while you are streaming. Closing it quits the program. Data:',

    // Einstellungen
    'Einstellungen': 'Settings',
    'Twitch-Kanal': 'Twitch channel',
    'deinkanal': 'yourchannel',
    '(Standard 3456)': '(default 3456)',
    'Neuer Port gilt nach dem Neustart. OBS-Adressen danach anpassen.': 'The new port applies after a restart. Update the addresses in OBS afterwards.',
    'Jetzt neu starten': 'Restart now',
    'Cooldown pro Zuschauer (Min.)': 'Cooldown per viewer (min)',
    'Anzeigedauer (Sek.)': 'Display time (s)',
    'Streamer ohne Cooldown': 'No cooldown for the streamer',
    'Töne im Overlay': 'Sounds in the overlay',
    'Lautstärke': 'Volume',
    'Speichern': 'Save',
    'Cooldowns zurücksetzen': 'Reset cooldowns',
    'automatisch': 'automatic',

    // Server verbinden
    'Server verbinden (optional)': 'Connect to server (optional)',
    'Verbindet das Programm mit deinem Simulat-Streamer-Server: Antworten im Chat ohne Token, auch YouTube und Kick spielen mit, Ziehen per Kanalpunkte. Ohne Server läuft alles wie gewohnt.': 'Connects the program to your Simulat-Streamer server: chat replies without a token, YouTube and Kick can play too, draws through channel points. Without a server everything works as before.',
    'Adresse (steht im Server unter Dienste → Meine Tools)': 'Address (shown on the server under Services → My tools)',
    'WebSocket-Passwort': 'WebSocket password',
    'leer = kein Passwort': 'empty = no password',
    'Chat über den Server': 'Chat through the server',
    'Verbinden': 'Connect',
    'Trennen': 'Disconnect',
    'Die Adresse des Servers ist ungültig.': 'The server address is invalid.',
    'Mit dem Server verbunden.': 'Connected to the server.',
    'Verbindung zum Server getrennt.': 'Disconnected from the server.',
    'Achtung: Der Server gehört zu #{}, hier ist #{} eingestellt.': 'Note: the server belongs to #{}, but #{} is set here.',
    'Der Server konnte die Antwort nicht in den Chat schreiben: {}': 'The server could not post the reply in chat: {}',
    'Ziehung vom Server ohne Zuschauer, übersprungen.': 'Draw from the server without a viewer, skipped.',

    // Animation
    'Änderungen gelten sofort. Mit „Vorschau“ siehst du sie im Overlay.': 'Changes apply immediately. Use “Preview” to see them in the overlay.',
    'Truhe (eingebaut)': 'Chest (built-in)',
    'Eigene Truhe (Bild oder Video)': 'Your own chest (image or video)',
    'Keine Box (nur Karte)': 'No box (card only)',
    '1. Warten/Rütteln': '1. Waiting/shaking',
    '(läuft in Schleife)': '(loops)',
    '2. Öffnen': '2. Opening',
    '(spielt einmal, optional)': '(plays once, optional)',
    'Wählen …': 'Choose …',
    'Karte erscheint nach (Sek., 0 = am Ende vom Öffnen-Clip)': 'Card appears after (s, 0 = at the end of the opening clip)',
    'Zusätzlich rütteln': 'Shake additionally',
    'Ton aus den Videos': 'Sound from the videos',
    'Am besten: WebM-Video mit transparentem Hintergrund (VP9 mit Alphakanal), quadratisch, z. B. 720 x 720. Geht auch: animiertes GIF, PNG/APNG, WEBP oder MP4 (ohne Transparenz). Bis 50 MB.': 'Best: a WebM video with a transparent background (VP9 with alpha channel), square, e.g. 720 x 720. Also possible: animated GIF, PNG/APNG, WEBP or MP4 (without transparency). Up to 50 MB.',
    'Text über der Box ({user} = Zuschauer, leer = kein Text)': 'Text above the box ({user} = viewer, empty = no text)',
    'Größe': 'Size',
    'Position waagerecht': 'Horizontal position',
    'Position senkrecht': 'Vertical position',
    'Einflug der Box (ms)': 'Box fly-in (ms)',
    'Rütteln (Sek.)': 'Shaking (s)',
    'Konfetti': 'Confetti',
    'Abgang der Karte': 'Card exit',
    'Ausblenden': 'Fade out',
    'Nach oben': 'Upwards',
    'Nach unten': 'Downwards',
    'Nach links': 'To the left',
    'Nach rechts': 'To the right',
    'Schrumpfen': 'Shrink',
    'Wegdrehen': 'Spin away',
    'Dauer des Abgangs (ms)': 'Exit duration (ms)',
    'Pause zwischen Ziehungen (ms)': 'Pause between draws (ms)',
    'Kartenhintergrund anzeigen': 'Show card background',
    'Seltene Stufen länger und größer': 'Rare tiers longer and larger',
    'Farbwechsel beim Rütteln': 'Colour change while shaking',
    'Lichtblitz': 'Flash of light',
    'Lichtstrahlen': 'Light rays',
    'Druckwelle': 'Shock wave',
    'Bild wackelt (sehr selten)': 'Screen shakes (very rare)',
    'Glitzer (selten und Shiny)': 'Sparkle (rare and shiny)',
    'Karte umdrehen': 'Flip card',
    'Karte schwebt': 'Card floats',
    '▶ Vorschau': '▶ Preview',
    'Standard': 'Default',
    'gespeichert ✓': 'saved ✓',
    'lade hoch …': 'uploading …',
    'Datei{}': 'File{}',
    'Animation auf Standard zurücksetzen?': 'Reset the animation to the defaults?',
    'Die Datei ist größer als 50 MB.': 'The file is larger than 50 MB.',

    // Schriften
    'Schriften': 'Fonts',
    'Schriftart (auf dem PC installiert)': 'Font (installed on the PC)',
    'z. B. Segoe UI': 'e.g. Segoe UI',
    'Eigene Schriftdatei': 'Your own font file',
    '(TTF, OTF, WOFF; hat Vorrang)': '(TTF, OTF, WOFF; takes precedence)',
    'eigene Datei': 'own file',
    'Alles fett': 'Everything bold',
    'Seltenheit in GROSSBUCHSTABEN': 'Rarity in CAPITALS',
    'Schatten/Kontur': 'Shadow/outline',
    'aus': 'off',
    'leicht': 'light',
    'stark': 'strong',
    'Größe (px)': 'Size (px)',
    'Farbe': 'Colour',
    'Text über der Box': 'Text above the box',
    '… Zuschauername darin': '… viewer name in it',
    'Seltenheit': 'Rarity',
    'Farbe der Stufe': 'Colour of the tier',
    'Name des Items': 'Item name',
    'Zuschauer auf der Karte': 'Viewer on the card',
    'Neu-Hinweis': '“New” label',
    'Shiny-Hinweis': 'Shiny label',
    'Die Schriftdatei ist größer als 20 MB.': 'The font file is larger than 20 MB.',

    // Antworten im Chat
    'Antworten im Chat (optional)': 'Replies in chat (optional)',
    'Ohne Token liest das Programm den Chat nur mit. Mit Token antwortet es im Chat (Ergebnis, Cooldown und der Sammlungs-Befehl).': 'Without a token the program only reads the chat. With a token it replies in chat (result, cooldown and the collection command).',
    'Konto-Name (Bot oder dein Kanal)': 'Account name (bot or your channel)',
    'OAuth-Token': 'OAuth token',
    '(gespeichert)': '(saved)',
    '(keins)': '(none)',
    'Antworten aktiv': 'Replies active',
    'Token löschen': 'Delete token',

    // Sammelitems
    'Sammelitems': 'Collectibles',
    'Suchen …': 'Search …',
    'alle Seltenheiten': 'all rarities',
    '+ Neu': '+ New',
    'Bild wählen …': 'Choose image …',
    'Bild entfernen': 'Remove image',
    'Abbrechen': 'Cancel',
    'Löschen': 'Delete',
    'Neuer {}': 'New {}',
    'Gegenstand': 'item',
    'Ohne eigenes Bild wird das Symbol aus „Spiel“ gezeigt.': 'Without an image of its own, the symbol from “Game” is shown.',
    'Nichts gefunden.': 'Nothing found.',
    'Bild ist größer als 6 MB.': 'The image is larger than 6 MB.',
    '„{}“ löschen? Zuschauer, die ihn schon haben, behalten ihn in der Datei, er zählt aber nicht mehr mit.': 'Delete “{}”? Viewers who already have it keep it in the file, but it no longer counts.',

    // Spiel
    'Spiel': 'Game',
    'Name des Spiels': 'Name of the game',
    'Ein Gegenstand heißt': 'An item is called',
    'z. B. Eumel, Karte, Ente': 'e.g. Eumel, card, duck',
    'Chat-Befehl zum Ziehen': 'Chat command for drawing',
    'Chat-Befehl für die Sammlung (leer = aus)': 'Chat command for the collection (empty = off)',
    'Symbol ohne Bild': 'Symbol without image',
    'Shiny-Chance in %': 'Shiny chance in %',
    'Bezeichnung für Shiny': 'Name for shiny',
    'Hinweis bei neuem Gegenstand (leer = aus)': 'Label for a new item (empty = off)',
    'Farbe der Box und Karte': 'Colour of the box and card',
    'Schriftfarbe': 'Text colour',
    'Seltenheiten': 'Rarities',
    'Gewicht = wie oft diese Stufe gezogen wird, im Verhältnis zu den anderen. Oben = häufig, unten = selten (die Animation wird nach unten hin größer). Welche Items zu einer Seltenheit gehören, stellst du bei jedem Item unter': 'Weight = how often this tier is drawn in relation to the others. Top = common, bottom = rare (the animation gets bigger towards the bottom). Which items belong to a rarity is set for each item under',
    'ein. Seltenheiten ohne Items werden nicht gezogen.': 'above. Rarities without items are not drawn.',
    '+ Seltenheit': '+ Rarity',
    'Name der Seltenheit': 'Name of the rarity',
    'Gewicht': 'Weight',
    'nach oben': 'move up',
    'nach unten': 'move down',
    'entfernen': 'remove',
    'Items anzeigen': 'Show items',
    'noch keine Items': 'no items yet',
    'Erst das Spiel speichern, dann kannst du Items zuordnen.': 'Save the game first, then you can assign items.',
    '„{}“ hat noch ein Item. Ordne sie zuerst unter Sammelitems einer anderen Seltenheit zu oder lösche sie.': '“{}” still has one item. First assign it to another rarity under Collectibles or delete it.',
    '„{}“ hat noch {} Items. Ordne sie zuerst unter Sammelitems einer anderen Seltenheit zu oder lösche sie.': '“{}” still has {} items. First assign them to another rarity under Collectibles or delete them.',
    'Seltenheit „{}“ entfernen?': 'Remove the rarity “{}”?',
    '{} Seltenheiten, {} Gegenstände': '{} rarities, {} items',
    'nicht gespeichert': 'not saved',
    'Mindestens eine Seltenheit braucht Gewicht und Items.': 'At least one rarity needs a weight and items.',
    'Chat-Antworten': 'Chat replies',
    'Platzhalter: {user} {item} {rarity} {shiny} {unique} {total} {minutes} {draws} {shinies} {word} {trigger} {shinyLabel}': 'Placeholders: {user} {item} {rarity} {shiny} {unique} {total} {minutes} {draws} {shinies} {word} {trigger} {shinyLabel}',
    'Nach dem Ziehen': 'After drawing',
    'Zusatz, wenn neu': 'Addition if new',
    'Sammlung': 'Collection',
    'Sammlung leer': 'Collection empty',
    'Spiel speichern': 'Save game',
    'Exportieren': 'Export',
    'Importieren': 'Import',
    'Eumel-Vorlage laden': 'Load Eumel template',
    'Alle Spiel-Einstellungen durch die Eumel-Vorlage ersetzen? Die Sammlungen der Zuschauer bleiben erhalten.': 'Replace all game settings with the Eumel template? The viewers’ collections are kept.',
    'Vorlage geladen ✓': 'Template loaded ✓',
    'importiert, bitte speichern': 'imported, please save',
    'Die Datei ist kein gültiges Spiel.': 'The file is not a valid game.',
    'zufällig': 'random',

    // Sammlungen und Verlauf
    'Sammlungen': 'Collections',
    'Noch niemand hat gezogen.': 'Nobody has drawn yet.',
    'Zuschauer': 'Viewer',
    'Stück': 'Items',
    'Züge': 'Draws',
    '← Zurück': '← Back',
    'Verlauf': 'History',
    'Programm wird beendet.': 'Program is closing.',
    'Programm wird neu gestartet.': 'Program is restarting.',
    'Einstellungen gespeichert.': 'Settings saved.',
    'Einstellungen vom Server übernommen.': 'Settings taken over from the server.',
    'Port {} gespeichert, wird nach dem Neustart verwendet.': 'Port {} saved, it will be used after the restart.',
    'Mit #{} verbunden (Antworten im Chat aktiv).': 'Connected to #{} (replies in chat active).',
    'Mit #{} verbunden (nur lesen).': 'Connected to #{} (read only).',
    'Anmeldung fehlgeschlagen. Prüfe Bot-Name und Token im Dock.': 'Sign-in failed. Check the bot name and token in the dock.',
    '{}: Cooldown, noch {} Min.': '{}: cooldown, {} min left',
    '{} zieht {} ({})': '{} draws {} ({})',
    '{} heißt jetzt {}.': '{} is now called {}.',
    'Bild für {} entfernt.': 'Image for {} removed.',
    'Bild für {} gespeichert.': 'Image for {} saved.',
    'Eumel-Bild gespeichert.': 'Eumel image saved.',
    'Eumel-Bild entfernt.': 'Eumel image removed.',
    '{} hinzugefügt.': '{} added.',
    '{} gelöscht.': '{} deleted.',
    'Animation gespeichert.': 'Animation saved.',
    'Overlay geleert.': 'Overlay cleared.',
    'Overlay neu geladen.': 'Overlay reloaded.',
    'Alle Cooldowns zurückgesetzt.': 'All cooldowns reset.',
    'Spiel gespeichert: {} ({} Gegenstände, {} Seltenheiten).': 'Game saved: {} ({} items, {} rarities).',
    'Keine Ziehung möglich: keine Seltenheit mit Gewicht und Items.': 'No draw possible: no rarity with a weight and items.',

    // Fehlermeldungen des Servers
    'Keine Seltenheit hat Gewicht und Items.': 'No rarity has a weight and items.',
    'Bitte einen Namen eingeben.': 'Please enter a name.',
    'Unbekannte Seltenheit.': 'Unknown rarity.',
    'Unbekannter Gegenstand.': 'Unknown item.',
    '„{}“ gibt es schon.': '“{}” already exists.',
    '„{}“ gibt es nicht mehr.': '“{}” no longer exists.',
    'Der letzte Gegenstand kann nicht gelöscht werden.': 'The last item cannot be deleted.',
    'Kein unterstütztes Bild (PNG, GIF, WEBP, JPG, SVG).': 'Not a supported image (PNG, GIF, WEBP, JPG, SVG).',
    'Nicht unterstützt. Erlaubt: WebM, MP4, GIF, PNG/APNG, WEBP, JPG, SVG.': 'Not supported. Allowed: WebM, MP4, GIF, PNG/APNG, WEBP, JPG, SVG.',
    'Port muss zwischen 1024 und 65535 liegen.': 'The port must be between 1024 and 65535.',
    'Schrift bitte als TTF, OTF, WOFF oder WOFF2.': 'Please use a TTF, OTF, WOFF or WOFF2 font.',
    '{} gespeichert.': '{} saved.',
  };

  let wahl = (document.cookie.match(/(?:^|; )sprache=(de|en)/) || [])[1] || '';
  if (!wahl) try { wahl = localStorage.getItem('sprache') || ''; } catch (e) {}
  const englisch = wahl ? wahl === 'en' : !/^de/i.test(navigator.language || 'de');

  // Auswahl „Sprache / Language“, falls die Seite eine hat
  document.addEventListener('DOMContentLoaded', () => {
    const s = document.getElementById('sprachwahl');
    if (!s) return;
    s.value = wahl;
    s.onchange = () => {
      document.cookie = `sprache=${s.value}; Path=/; SameSite=Lax; Max-Age=${s.value ? 31536000 : 0}`;
      try { s.value ? localStorage.setItem('sprache', s.value) : localStorage.removeItem('sprache'); } catch (e) {}
      location.reload();
    };
  });
  if (!englisch) return;

  const fest = new Map(), vorlagen = [];
  for (const [de, en] of Object.entries(EN)) {
    if (de.includes('{}')) vorlagen.push([new RegExp('^' + de.split('{}').map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]*?)') + '$'), en]);
    else fest.set(de, en);
  }
  const t = s => {
    const kern = String(s).trim(), k = kern.replace(/[ \t\n]+/g, ' ');
    if (!k) return s;
    let en = fest.get(k);
    if (en === undefined) for (const [re, vorlage] of vorlagen) {
      const m = re.exec(k);
      if (m) { let i = 1; en = vorlage.replace(/\{\}/g, () => t(m[i++])); break; }
    }
    return en === undefined ? s : String(s).replace(kern, () => en);
  };
  const setze = (alt, neu, tun) => { if (neu !== alt) tun(neu); };
  const element = e => {
    for (const a of ['title', 'placeholder', 'aria-label', 'label', 'alt']) {
      const v = e.getAttribute(a);
      if (v) setze(v, t(v), n => e.setAttribute(a, n));
    }
  };
  const gehe = n => {
    if (n.nodeType === 3) {
      const p = n.parentNode && n.parentNode.nodeName;
      if (p !== 'SCRIPT' && p !== 'STYLE' && p !== 'TEXTAREA') setze(n.nodeValue, t(n.nodeValue), x => { n.nodeValue = x; });
    } else if (n.nodeType === 1) {
      element(n);
      n.childNodes.forEach(gehe);
    }
  };
  new MutationObserver(liste => {
    for (const m of liste) {
      if (m.type === 'childList') m.addedNodes.forEach(gehe);
      else if (m.type === 'characterData') gehe(m.target);
      else element(m.target);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder', 'aria-label', 'label', 'alt'] });
  for (const f of ['confirm', 'alert']) { const alt = window[f].bind(window); window[f] = s => alt(t(s)); }
  document.documentElement.lang = 'en';
  gehe(document.documentElement);
})();
