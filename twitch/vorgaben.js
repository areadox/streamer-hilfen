// Erzeugt von paket.sh aus den JSON-Dateien der Overlays, nicht von Hand ändern.
window.HILFEN_VORGABEN = {
 "alert-overlay/alerts.json": {
  "lautstaerke": 0.8,
  "soundordner": "sounds/",
  "abstand": 130,
  "alerts": {
   "follow": {
    "aktiv": true,
    "titel": "NEW FOLLOWER DETECTED",
    "system": "NEURAL_LINK",
    "status": "IDENTITY DECRYPTED",
    "kanjiLinks": "接続",
    "kanjiRechts": "新規",
    "kopf": "gelb",
    "kopftext": "schwarz",
    "rahmen": "pink",
    "dauer": 7,
    "sound": "synth:follow",
    "text": "JOINED THE AREADOX NETWORK",
    "chat": "Willkommen im Netzwerk, @{name}! Danke fürs Folgen 💜"
   },
   "sub": {
    "aktiv": true,
    "titel": "NEW SUBSCRIBER",
    "system": "CHROME_INSTALL",
    "status": "IDENTITY DECRYPTED",
    "kanjiLinks": "契約",
    "kanjiRechts": "強化",
    "kopf": "cyan",
    "kopftext": "schwarz",
    "rahmen": "cyan",
    "dauer": 8,
    "sound": "synth:sub",
    "text": "HAS INSTALLED PREMIUM CHROME",
    "stufe": true,
    "chat": "@{name} hat Premium-Chrome installiert – danke für den Sub! 🔧"
   },
   "resub": {
    "aktiv": true,
    "titel": "RESUB DETECTED",
    "system": "CHROME_UPGRADE",
    "status": "IDENTITY DECRYPTED",
    "kanjiLinks": "継続",
    "kanjiRechts": "強化",
    "kopf": "cyan",
    "kopftext": "schwarz",
    "rahmen": "cyan",
    "dauer": 8,
    "sound": "synth:sub",
    "text": "{anzahl} MONATE IM NETZWERK",
    "textOhne": "IST WIEDER IM NETZWERK",
    "stufe": true,
    "chat": "@{name} ist seit {anzahl} Monaten im Netzwerk – danke für den Resub! 🔧"
   },
   "giftsub": {
    "aktiv": true,
    "titel": "SUB GIFTED",
    "system": "PACKAGE_DROP",
    "status": "IDENTITY DECRYPTED",
    "kanjiLinks": "贈物",
    "kanjiRechts": "配達",
    "kopf": "lila",
    "kopftext": "weiss",
    "rahmen": "lila",
    "dauer": 7.5,
    "sound": "synth:sub",
    "text": "SCHENKT {empfaenger} EIN SUB",
    "textOhne": "HAT EIN SUB VERSCHENKT",
    "stufe": true,
    "chat": "@{name} schenkt @{empfaenger} ein Sub – vielen Dank! 🎁"
   },
   "giftbomb": {
    "aktiv": true,
    "titel": "GIFT BOMB INCOMING",
    "system": "MASS_DEPLOY",
    "status": "IDENTITY DECRYPTED",
    "kanjiLinks": "爆弾",
    "kanjiRechts": "贈物",
    "kopf": "pink",
    "kopftext": "schwarz",
    "rahmen": "lila",
    "dauer": 10,
    "sound": "synth:big",
    "text": "WIRFT {anzahl} SUBS INS NETZWERK",
    "gross": true,
    "stufe": true,
    "chat": "@{name} wirft {anzahl} Subs ins Netzwerk – vielen Dank! 💣"
   },
   "cheer": {
    "aktiv": true,
    "titel": "BITS RECEIVED",
    "system": "EDDIES_TRANSFER",
    "status": "IDENTITY DECRYPTED",
    "kanjiLinks": "送金",
    "kanjiRechts": "電子",
    "kopf": "gelb",
    "kopftext": "schwarz",
    "rahmen": "gelb",
    "dauer": 7.5,
    "sound": "synth:cheer",
    "text": "SENDET {anzahl} BITS",
    "chat": "Danke für {anzahl} Bits, @{name}! ⚡"
   },
   "raid": {
    "aktiv": true,
    "titel": "RAID INCOMING",
    "system": "PERIMETER_BREACH",
    "status": "IDENTITY DECRYPTED",
    "kanjiLinks": "襲撃",
    "kanjiRechts": "警報",
    "kopf": "pink",
    "kopftext": "schwarz",
    "rahmen": "pink",
    "dauer": 10,
    "sound": "synth:big",
    "text": "STÜRMT REIN MIT {anzahl} RUNNERN",
    "gross": true,
    "chat": "Raid-Alarm! @{name} stürmt mit {anzahl} Runnern rein – willkommen alle! Schaut auch mal bei @{name} vorbei 💜"
   },
   "spende": {
    "aktiv": true,
    "titel": "DONATION RECEIVED",
    "system": "CREDCHIP_TRANSFER",
    "status": "IDENTITY DECRYPTED",
    "kanjiLinks": "寄付",
    "kanjiRechts": "感謝",
    "kopf": "gelb",
    "kopftext": "schwarz",
    "rahmen": "cyan",
    "dauer": 9,
    "sound": "synth:cheer",
    "text": "SPENDET {anzahl}",
    "nachricht": true,
    "chat": "Vielen Dank für {anzahl}, @{name}! 💛"
   }
  }
 },
 "chat-overlay/einstellungen.json": {
  "position": "unten-links",
  "breite": 560,
  "hoehe": 760,
  "schrift": 26,
  "farbe": "#00e5ff",
  "hintergrund": "karte",
  "anzahl": 15,
  "zeit": 0,
  "twitch": true,
  "youtube": true,
  "kick": true,
  "plattform": true,
  "abzeichen": true,
  "emotes": true,
  "befehle": false,
  "verstecken": "streamelements, nightbot"
 },
 "vip-overlay/einstellungen.json": {
  "wer": "vip",
  "titel": "VIP im Chat",
  "text": "ist jetzt da – Platz machen!",
  "nachricht": true,
  "chat": "💎 VIP-Alarm! Willkommen im Stream, @{name}!",
  "dauer": 8,
  "lautstaerke": 0.8,
  "farbe": "#ffd34d"
 },
 "werbe-overlay/werbung.json": {
  "modus": "liste",
  "intervall": 20,
  "start": null,
  "dauer": 14,
  "cooldown": 60,
  "pos": "unten",
  "lautstaerke": 0.8,
  "hinweis": "IM CHAT FÜR DEN LINK",
  "werbungen": [
   {
    "id": "github",
    "befehl": "!github",
    "farbe": "cyan",
    "symbol": "branch",
    "kopf": "OPEN SOURCE // REPOSITORY ONLINE",
    "system": "GIT_UPLINK",
    "status": "ZUGRIFF GEWÄHRT",
    "kanji": "開発",
    "gross": "GITHUB.COM/AREADOX",
    "text": "SELBST PROGRAMMIERTE TOOLS — KOSTENLOS",
    "github": "areadox"
   },
   {
    "id": "discord",
    "befehl": "!discord,!dc",
    "farbe": "lila",
    "symbol": "chat",
    "kopf": "COMMUNITY-KANAL // OFFEN",
    "system": "COMMS_LINK",
    "status": "FREQUENZ GEFUNDEN",
    "kanji": "仲間",
    "gross": "DISCORD.GG/DEINLINK",
    "text": "QUATSCHEN, ZOCKEN, NEUIGKEITEN",
    "chips": [
     "Stream-Ankündigungen",
     "Clips",
     "Zusammen spielen"
    ]
   },
   {
    "id": "follow",
    "aktiv": false,
    "farbe": "pink",
    "symbol": "herz",
    "kopf": "SIGNAL VERSTÄRKEN",
    "system": "NEURAL_LINK",
    "status": "WARTE AUF EINGABE",
    "kanji": "応援",
    "gross": "FOLLOW NICHT VERGESSEN",
    "text": "DANN VERPASST DU KEINEN STREAM",
    "hinweis": "DANKE FÜRS ZUSCHAUEN!"
   }
  ]
 },
 "abspann-overlay/einstellungen.json": {
  "titel": "Danke fürs Zuschauen",
  "untertitel": "",
  "schluss": "Bis zum nächsten Stream!",
  "tempo": 70,
  "farbe": "#05d9e8",
  "farbe2": "#ff2a6d",
  "groesse": 34,
  "breite": 1200,
  "start": "szene",
  "szene": "Abspann",
  "wiederholen": false,
  "zahlen": true,
  "raidFenster": false,
  "beenden": "nie",
  "nachlauf": 10,
  "abschnitte": [
   {
    "id": "raided",
    "titel": "Raids",
    "an": true
   },
   {
    "id": "giftbomb",
    "titel": "Sub-Bomben",
    "an": true
   },
   {
    "id": "giftsub",
    "titel": "Verschenkte Subs",
    "an": true
   },
   {
    "id": "sub",
    "titel": "Neue Abos",
    "an": true
   },
   {
    "id": "resub",
    "titel": "Wieder-Abos",
    "an": true
   },
   {
    "id": "cheer",
    "titel": "Bits",
    "an": true
   },
   {
    "id": "donation",
    "titel": "Spenden",
    "an": true
   },
   {
    "id": "follow",
    "titel": "Neue Follower",
    "an": true
   },
   {
    "id": "hypeTrain",
    "titel": "Hype-Train",
    "an": true
   },
   {
    "id": "moderators",
    "titel": "Moderatoren",
    "an": true
   },
   {
    "id": "vips",
    "titel": "VIPs",
    "an": true
   },
   {
    "id": "chatters",
    "titel": "Im Chat dabei",
    "an": true
   }
  ]
 }
};
