/* Englische Fassung der Übersicht (index.html). Die Seite selbst ist deutsch, hier steht das Englische dazu
   (deutsch: englisch, `{}` = eingesetzter Wert); übersetzt wird im Browser, auch per file://.
   Es gilt die Wahl unter „Sprache / Language“, sonst die Sprache des Browsers. Die Overlays haben je eine eigene
   sprache.js: Einstellseiten richten sich nach derselben Wahl, Overlays im Stream nur nach sprache=en in der Adresse.
   Copyright (C) 2026 areadox – GPL-3.0-or-later, siehe LICENSE */
(function () {
  'use strict';
  const EN = {
    "Dateiname nicht erlaubt: {}": "File name not allowed: {}",
    "Öffne diese Seite als Dock in OBS.": "Open this page as a dock in OBS.",
    "Anmeldung und Einstellungen liegen im Browser von OBS, von hier aus kommen sie dort nicht an.": "Sign-in and settings are stored in the OBS browser; from here they do not get there.",
    "Lass den entpackten Ordner dort liegen, wo er bleiben soll. OBS merkt sich den Platz.": "Leave the unpacked folder where it is meant to stay. OBS remembers the location.",
    "In OBS": "In OBS, open",
    "Docks → Benutzerdefinierte Browser-Docks…": "Docks → Custom Browser Docks…",
    "öffnen.": ".",
    "Als Namen": "Enter",
    "und als URL diese Adresse eintragen:": "as the name and this address as the URL:",
    "Im neuen Dock bei Twitch anmelden.": "Sign in to Twitch in the new dock.",
    "Adresse kopieren": "Copy address",
    "Mit Twitch anmelden": "Sign in with Twitch",
    "Neu anmelden": "Sign in again",
    "Abmelden": "Sign out",
    "Öffne": "Open",
    "im Browser oder am Handy und bestätige dort diesen Code:": "in your browser or on your phone and confirm this code there:",
    "Link kopieren": "Copy link",
    "Abbrechen": "Cancel",
    "Adresse kopieren und in OBS als neue Quelle": "Copy the address and add it in OBS as a new source of type",
    "einfügen, Breite 1920, Höhe 1080. „Lokale Datei“ bleibt dabei aus. Die Quelle nicht „herunterfahren, wenn nicht sichtbar“.": ", width 1920, height 1080. Leave “Local file” off. Do not tick “Shutdown source when not visible”.",
    "Die Einstellungen liegen nur in OBS auf diesem PC.": "The settings are stored only in OBS on this PC.",
    "Anleitung und Quellcode": "Guide and source code",
    "Adresse kopieren:": "Copy address:",
    "Adresse kopiert": "Address copied",
    "oben links": "top left",
    "oben mittig": "top centre",
    "oben rechts": "top right",
    "Mitte links": "middle left",
    "Mitte": "centre",
    "Mitte rechts": "middle right",
    "unten links": "bottom left",
    "unten mittig": "bottom centre",
    "unten rechts": "bottom right",
    "Follows, Subs, Gift-Subs, Bits, Raids und eigene Alerts": "Follows, subs, gift subs, bits, raids and your own alerts",
    "Der Twitch-Chat mit Emotes und Abzeichen": "The Twitch chat with emotes and badges",
    "Hintergrund": "Background",
    "dunkle Karte pro Nachricht": "dark card per message",
    "ohne, Text mit Schatten": "none, text with shadow",
    "Breite (px)": "Width (px)",
    "Höhe (px)": "Height (px)",
    "Schriftgröße": "Font size",
    "Höchstens so viele Nachrichten": "At most this many messages",
    "Ausblenden nach (Sek., 0 = nie)": "Hide after (sec., 0 = never)",
    "Diese Namen nicht zeigen": "Do not show these names",
    "Twitch-Zeichen vor dem Namen": "Twitch icon before the name",
    "Abzeichen für Mods, VIPs und Abos": "Badges for mods, VIPs and subs",
    "Emotes von 7TV, BetterTTV, FrankerFaceZ": "Emotes from 7TV, BetterTTV, FrankerFaceZ",
    "Befehle mit ! zeigen": "Show commands starting with !",
    "Karte bei !so (Mods und du), bei Raids und wenn befreundete Streamer schreiben": "Card on !so (mods and you), on raids and when befriended streamers write",
    "Eigener Sound pro Streamer, sonst der für alle": "Own sound per streamer, otherwise the one for everyone",
    "Eigener Sound pro VIP, sonst der für alle": "Own sound per VIP, otherwise the one for everyone",
    "Überschrift": "Heading",
    "Nur in dieser OBS-Szene (leer = wo die Quelle liegt)": "Only in this OBS scene (empty = wherever the source is)",
    "Dauer ohne Sound (Sek.)": "Duration without sound (sec.)",
    "Lautstärke %": "Volume %",
    "VIP-Begrüßung": "VIP welcome",
    "Begrüßt VIPs bei ihrer ersten Nachricht im Stream": "Welcomes VIPs at their first message in the stream",
    "Wer wird begrüßt?": "Who is welcomed?",
    "VIPs und Moderatoren": "VIPs and moderators",
    "VIPs, Moderatoren und Abonnenten": "VIPs, moderators and subscribers",
    "Zusätzlich diese Zuschauer": "Also these viewers",
    "Text unter dem Namen": "Text below the name",
    "Chatnachricht (leer = keine)": "Chat message (empty = none)",
    "Farbe": "Colour",
    "Erste Chatnachricht auf der Karte zeigen": "Show the first chat message on the card",
    "Werbung": "Ads",
    "Einblendungen für Discord, Website & Co., im Wechsel oder per Chatbefehl. Trag zuerst deine eigenen Links ein.": "Inserts for Discord, website & co., rotating or by chat command. Enter your own links first.",
    "Abspann": "Credits",
    "Rolltext mit allen, die im Stream dabei waren": "Rolling text with everyone who was there in the stream",
    "Untertitel": "Subtitle",
    "Schlusstext": "Closing text",
    "Wann starten?": "When to start?",
    "Wenn die OBS-Szene aktiv wird": "When the OBS scene becomes active",
    "Beim Laden der Browserquelle": "When the browser source loads",
    "Nur per Test-Knopf": "Only with the test button",
    "OBS-Szene": "OBS scene",
    "Tempo (px pro Sek.)": "Speed (px per sec.)",
    "Schriftgröße (px)": "Font size (px)",
    "Farbe 1": "Colour 1",
    "Farbe 2": "Colour 2",
    "Zahlen zeigen (Bits, Monate, Zuschauer)": "Show numbers (bits, months, viewers)",
    "Wiederholen": "Repeat",
    "Befreundete Streamer, einer pro Zeile. Eigener Text für die Karte nach einem Doppelpunkt": "Befriended streamers, one per line. Your own text for the card after a colon",
    "kanalname: Mein Lieblings-Streamer!": "channelname: My favourite streamer!",
    "Speichern": "Save",
    "Das ist kein Twitch-Name: {}": "This is not a Twitch name: {}",
    "Gespeichert": "Saved",
    "Twitch-Name, leer = für alle": "Twitch name, empty = for everyone",
    "Bitte eine MP3-Datei wählen": "Please choose an MP3 file",
    "Die Datei ist zu groß (höchstens 15 MB)": "The file is too large (15 MB at most)",
    "Sound gespeichert": "Sound saved",
    "für alle": "for everyone",
    "Entfernen": "Remove",
    "Testen": "Test",
    "Stopp": "Stop",
    "Einstellen": "Set up",
    "Verbinde mit Twitch …": "Connecting to Twitch …",
    "Nicht angemeldet": "Not signed in",
    "Overlays für Twitch und OBS, ohne Zusatzprogramm: Alerts, Chat, Shoutout, VIP-Begrüßung, Werbung und Abspann.": "Overlays for Twitch and OBS without an additional program: alerts, chat, shoutout, VIP welcome, ads and credits.",
    "Herunterladen (ZIP)": "Download (ZIP)",
    "Danach entpacken und": "Then unpack it and open",
    "aus dem Ordner öffnen, dort steht der Rest.": "from the folder, the rest is explained there.",
    "Angemeldet als {}": "Signed in as {}",
    "Automatisch": "Automatic",
    "Nicht verfügbar: {}; {}; {}": "Not available: {}; {}; {}",
    "Nicht verfügbar: {}; {}": "Not available: {}; {}",
    "Nicht verfügbar: {}": "Not available: {}",
    "Subs und Raids: {}": "Subs and raids: {}",
    "gelöschte Nachrichten: {}": "deleted messages: {}",
    "geleerter Chat: {}": "cleared chat: {}",
    "Kanalpunkte: {}": "Channel points: {}",
    "Streamstart: {}": "Stream start: {}",
    "Twitch antwortet nicht ({})": "Twitch does not respond ({})",
    "Twitch-Fehler {}": "Twitch error {}",
    "nicht bei Twitch angemeldet": "not signed in to Twitch",
    "Twitch hat die Anmeldung nicht bestätigt, bitte noch einmal versuchen.": "Twitch did not confirm the sign-in, please try again.",
    "Der Code ist abgelaufen, bitte noch einmal versuchen.": "The code has expired, please try again.",
    "Die Anmeldung bei Twitch ist abgelaufen, bitte neu anmelden": "The Twitch sign-in has expired, please sign in again",
    "Die Anmeldung bei Twitch ist abgelaufen, bitte neu anmelden (Twitch: {})": "The Twitch sign-in has expired, please sign in again (Twitch: {})",
    "Zugriff entzogen": "access revoked",
    "Verbunden mit Twitch als {}": "Connected to Twitch as {}",
    "Keine Verbindung zu Twitch: {}. Neuer Versuch folgt.": "No connection to Twitch: {}. Trying again shortly.",
    "Twitch meldet sich nicht mehr": "Twitch no longer responds",
    "Verbindung zu Twitch getrennt": "Connection to Twitch lost",
  };

  const imStream = document.currentScript.hasAttribute('data-stream');
  const adresse = new URLSearchParams(location.search).get('sprache');
  let wahl = (document.cookie.match(/(?:^|; )sprache=(de|en)/) || [])[1] || '';
  if (!wahl) try { wahl = localStorage.getItem('sprache') || ''; } catch (e) {}
  const englisch = imStream ? adresse === 'en' : wahl || adresse ? (wahl || adresse) === 'en' : !/^de/i.test(navigator.language || 'de');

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
  for (const f of ['confirm', 'alert', 'prompt']) { const alt = window[f].bind(window); window[f] = (s, ...rest) => alt(t(s), ...rest); }
  document.documentElement.lang = 'en';
  gehe(document.documentElement);
})();
