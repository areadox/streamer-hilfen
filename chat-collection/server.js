'use strict';
// Chat Collection – Sammelspiel für den Twitch-Chat (früher: Eumel Collection für StreamElements)
// Liest den Twitch-Chat, verwaltet Sammlungen + Cooldowns und stellt
// Overlay (Browserquelle), Dock und Programmfenster für OBS bereit.
// Das Spiel (Name, Seltenheiten, Gegenstände, Befehle, Texte) ist frei einstellbar.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const VERSION = '0.0.14';
process.title = 'Chat Collection';

// ---------------------------------------------------------------- Pfade
// Aufruf-Parameter (z. B. vom OBS-Skript): --basis <Ordner> --ohne-fenster --eltern-pid <PID>
{
  const av = process.argv;
  for (let i = 0; i < av.length; i++) {
    if (av[i] === '--basis' && av[i + 1]) process.env.EUMEL_BASE_DIR = av[++i];
    else if (av[i] === '--ohne-fenster') process.env.EUMEL_NO_WINDOW = '1';
    else if (av[i] === '--eltern-pid' && av[i + 1]) process.env.EUMEL_PARENT_PID = av[++i];
  }
}
let isSea = false;
try { isSea = require('node:sea').isSea(); } catch { /* ältere Node-Version */ }
const BASE_DIR = process.env.EUMEL_BASE_DIR || (isSea ? path.dirname(process.execPath) : __dirname);
const DATA_DIR = path.join(BASE_DIR, 'daten');
// Übernahme der Daten aus Version 1 (Ordner eumel-daten)
try {
  const old = path.join(BASE_DIR, 'eumel-daten');
  if (!fs.existsSync(DATA_DIR) && fs.existsSync(old)) fs.renameSync(old, DATA_DIR);
} catch {}
const IMG_DIR = path.join(DATA_DIR, 'bilder');
const CONFIG_FILE = path.join(DATA_DIR, 'einstellungen.json');
const DB_FILE = path.join(DATA_DIR, 'sammlung.json');
fs.mkdirSync(IMG_DIR, { recursive: true });

function asset(name) {
  if (isSea) return require('node:sea').getAsset(name, 'utf8');
  return fs.readFileSync(path.join(__dirname, 'public', name), 'utf8');
}

// Hilfe auf Englisch? Cookie "sprache" (Wahl in Dock, Programmfenster oder Hilfe), sonst Browsersprache, ohne Angabe Deutsch
function istEnglisch(req) {
  const wahl = /(?:^|;\s*)sprache=(de|en)/.exec(req.headers.cookie || '');
  if (wahl) return wahl[1] === 'en';
  const sprache = (req.headers['accept-language'] || '').trim();
  return sprache !== '' && !/^de/i.test(sprache);
}

// ---------------------------------------------------------------- Spiel-Vorlage (Eumel, aus dem Original-Widget)
const EUMEL_PRESET = {
  name: 'Eumel Collection',
  itemWord: 'Eumel',           // wie ein einzelner Gegenstand heißt (für Texte)
  symbol: '✦',                 // wird gezeigt, wenn kein Bild vorhanden ist
  shinyChance: 2,              // Prozent
  shinyLabel: '✨ Shiny',
  newLabel: 'NEU IN DER SAMMLUNG',
  accent: '#851b32',           // Hauptfarbe der Box/Karte
  textColor: '#ffe4a0',
  tiers: [
    ['Gewöhnlich', 45, '#dddddd', 'Schlafmützen,Kuschel,Frühstücks,Pyjama,Kaffee,Tee,Keks,Lese,Musik,Regen,Picknick,Wolken,Blumen,Wiesen,Strand'],
    ['Ungewöhnlich', 25, '#71e58b', 'Gärtner,Angler,Pilz,Wald,Schmetterlings,Bienen,Schnee,Herbst,Frühlings,Sonnen'],
    ['Selten', 15, '#68baff', 'Piraten,Detektiv,Gaming,Pixel,Weltraum,Abenteuer,Musiker,Koch,Entdecker'],
    ['Episch', 10, '#c38aff', 'Magier,Hexen,Kristall,Mond,Sternen,Feuer,Eis,Sturm'],
    ['Legendär', 4, '#ffd15a', 'Königs,Königinnen,Diamant,Phönix,Regenbogen'],
    ['Mystisch', 1, '#ff77bf', 'Galaxie,Nebel,Polarlicht'],
  ].map(([name, weight, color, items]) => ({ name, weight, color, items: items.split(',').map(n => n + '-Eumel') })),
  trigger: '!eumel',
  collectionTrigger: '!eumels',
  texts: {
    drawn: '@{user} hat {shiny}{item} ({rarity}) gezogen!',
    newItem: ' Neu in der Sammlung ({unique}/{total}).',
    cooldown: '@{user} dein nächster {word} wartet noch {minutes} Min.',
    collection: '@{user} hat {unique}/{total} verschiedene {word} ({draws} Ziehungen, {shinies} {shinyLabel}).',
    empty: '@{user} hat noch keine {word}. Tippe {trigger}!',
  },
};

function cleanGame(g, current) {
  const p = EUMEL_PRESET;
  const str = (v, d, max = 200) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : d);
  const color = (v, d) => (/^#[0-9a-f]{6}$/i.test(v || '') ? v : d);
  g = g && typeof g === 'object' ? g : {};
  // Items werden im Spiel-Editor nicht bearbeitet: Stufen mit "from" behalten die Items der bisherigen Stufe.
  const seen = new Set();
  let tiers = Array.isArray(g.tiers) ? g.tiers.slice(0, 50).map(t => {
    const from = current && Number.isInteger(t && t.from) ? current.tiers[t.from] : null;
    const raw = from ? from.items : (Array.isArray(t && t.items) ? t.items : String((t && t.items) || '').split(/[,\n]/));
    const items = [...new Set(raw.map(s => String(s).trim().slice(0, 60)).filter(Boolean))].filter(n => !seen.has(n));
    items.forEach(n => seen.add(n));
    return { name: str(t && t.name, 'Stufe', 40), weight: Math.max(0, Number(t && t.weight) || 0), color: color(t && t.color, '#dddddd'), items };
  }) : [];
  if (!tiers.some(t => t.items.length && t.weight > 0)) tiers = JSON.parse(JSON.stringify(p.tiers));
  const texts = {};
  for (const k of Object.keys(p.texts)) texts[k] = typeof g.texts?.[k] === 'string' ? g.texts[k].slice(0, 300) : p.texts[k];
  const trig = v => str(v, '', 30).split(/\s+/)[0];
  return {
    name: str(g.name, p.name, 60),
    itemWord: str(g.itemWord, p.itemWord, 30),
    symbol: str(g.symbol, p.symbol, 8),
    shinyChance: Math.min(100, Math.max(0, Number(g.shinyChance ?? p.shinyChance) || 0)),
    shinyLabel: str(g.shinyLabel, p.shinyLabel, 30),
    newLabel: typeof g.newLabel === 'string' ? g.newLabel.slice(0, 60) : p.newLabel,
    accent: color(g.accent, p.accent),
    textColor: color(g.textColor, p.textColor),
    tiers,
    trigger: trig(g.trigger) || p.trigger,
    collectionTrigger: trig(g.collectionTrigger ?? p.collectionTrigger),
    texts,
  };
}

function allItems() {
  return config.game.tiers.flatMap((t, i) => t.items.map(name => ({ name, rarity: t.name, color: t.color, tier: i })));
}

function draw(forceTier) {
  const tiers = config.game.tiers;
  const w = t => (t.items.length ? t.weight : 0);
  const sum = tiers.reduce((a, t) => a + w(t), 0);
  if (!(sum > 0)) return null;
  let n = Math.random() * sum;
  let idx = tiers.findIndex(t => w(t) > 0 && (n -= w(t)) < 0);
  if (idx < 0) idx = tiers.map(w).findLastIndex(x => x > 0);
  if (Number.isInteger(forceTier) && tiers[forceTier] && tiers[forceTier].items.length) idx = forceTier;
  const t = tiers[idx];
  const name = t.items[Math.floor(Math.random() * t.items.length)];
  return { name, rarity: t.name, color: t.color, tier: idx, tierCount: tiers.length,
    shiny: forceTier === 'shiny' || Math.random() * 100 < config.game.shinyChance };
}

function fill(template, vars) {
  return String(template || '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}


// ---------------------------------------------------------------- Animation (einstellbar)
const ANIM_DEFAULTS = {
  box: 'truhe',            // truhe | bild | keine
  boxFile: '',             // eigene Truhe: Bild/Video zum Warten und Rütteln (daten/bilder)
  boxOpenFile: '',         // eigene Truhe: Bild/Video zum Öffnen (spielt einmal)
  shakeCustom: true,       // eigene Truhe zusätzlich rütteln
  revealAt: 0,             // Karte erscheint nach x Sek. des Öffnen-Clips (0 = am Ende)
  boxSound: true,          // Ton aus den Videos abspielen
  introText: '{user} öffnet eine Box …',
  scale: 100,              // Größe in %
  posX: 50, posY: 52,      // Mittelpunkt in % der Quelle
  dropMs: 750,             // Einflug der Box
  shakeSec: 1.3,           // Rütteln (Grundwert)
  rarityScaling: true,     // seltenere Stufen = länger und größer
  cardBg: true,            // Kartenhintergrund (Rahmen + Fläche)
  roulette: true, flash: true, rays: true, ring: true, screenShake: true, sparkle: true, flip: true, float: true,
  confetti: 100,           // Konfetti-Menge in %
  exitStyle: 'fade',       // fade | up | down | left | right | shrink | spin
  exitMs: 500,
  gapMs: 300,              // Pause zwischen zwei Ziehungen
  // Schriften
  fontFamily: 'Segoe UI',  // installierte Schrift
  fontFile: '',            // eigene Schriftdatei (daten/bilder/_schrift.*), hat Vorrang
  fontBold: false,         // alles fett
  introSize: 34, raritySize: 20, nameSize: 34, viewerSize: 21, newSize: 15, shinySize: 18,
  introColor: '#ffe4a0', introUserColor: '#ffffff', nameColor: '#ffe4a0', viewerColor: '#ffe4a0',
  textShadow: 2,           // 0 aus, 1 leicht, 2 normal, 3 stark
  rarityUpper: true,       // Seltenheit in Großbuchstaben
};
function cleanAnim(a) {
  a = a && typeof a === 'object' ? a : {};
  const d = ANIM_DEFAULTS, out = {};
  const num = (v, def, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };
  out.box = ['truhe', 'bild', 'keine'].includes(a.box) ? a.box : d.box;
  out.boxFile = typeof a.boxFile === 'string' ? path.basename(a.boxFile) : '';
  out.boxOpenFile = typeof a.boxOpenFile === 'string' ? path.basename(a.boxOpenFile) : '';
  out.revealAt = num(a.revealAt, d.revealAt, 0, 30);
  for (const k of ['shakeCustom', 'boxSound']) out[k] = typeof a[k] === 'boolean' ? a[k] : d[k];
  out.introText = typeof a.introText === 'string' ? a.introText.slice(0, 120) : d.introText;
  out.scale = num(a.scale, d.scale, 20, 300);
  out.posX = num(a.posX, d.posX, 0, 100);
  out.posY = num(a.posY, d.posY, 0, 100);
  out.dropMs = num(a.dropMs, d.dropMs, 0, 5000);
  out.shakeSec = num(a.shakeSec, d.shakeSec, 0, 10);
  out.confetti = num(a.confetti, d.confetti, 0, 300);
  out.exitMs = num(a.exitMs, d.exitMs, 0, 5000);
  out.gapMs = num(a.gapMs, d.gapMs, 0, 10000);
  out.fontFamily = typeof a.fontFamily === 'string' && a.fontFamily.trim() ? a.fontFamily.trim().replace(/["';{}<>]/g, '').slice(0, 60) : d.fontFamily;
  out.fontFile = typeof a.fontFile === 'string' ? path.basename(a.fontFile) : '';
  for (const k of ['introSize', 'raritySize', 'nameSize', 'viewerSize', 'newSize', 'shinySize']) out[k] = num(a[k], d[k], 6, 200);
  for (const k of ['introColor', 'introUserColor', 'nameColor', 'viewerColor']) out[k] = /^#[0-9a-f]{6}$/i.test(a[k] || '') ? a[k] : d[k];
  out.textShadow = num(a.textShadow, d.textShadow, 0, 3);
  for (const k of ['fontBold', 'rarityUpper']) out[k] = typeof a[k] === 'boolean' ? a[k] : d[k];
  for (const k of ['rarityScaling', 'cardBg', 'roulette', 'flash', 'rays', 'ring', 'screenShake', 'sparkle', 'flip', 'float'])
    out[k] = typeof a[k] === 'boolean' ? a[k] : d[k];
  out.exitStyle = ['fade', 'up', 'down', 'left', 'right', 'shrink', 'spin'].includes(a.exitStyle) ? a.exitStyle : d.exitStyle;
  return out;
}

// ---------------------------------------------------------------- Einstellungen
const DEFAULT_CONFIG = {
  port: 3456,
  channel: '',            // Twitch-Kanal (ohne #)
  cooldown: 5,            // Minuten, pro Zuschauer
  duration: 8,            // Anzeigedauer der Karte in Sekunden
  figureFile: '',         // Standardbild (Datei in daten/bilder)
  botUser: '',            // optional: Bot-/Streamer-Konto zum Antworten im Chat
  botToken: '',           // optional: OAuth-Token (oauth:...)
  chatReplies: true,      // Antworten im Chat, wenn Token vorhanden
  broadcasterNoCooldown: true,
  sound: true,            // Töne im Overlay
  volume: 60,
  serverUrl: '',          // optional: Simulat-Streamer-Server (ws://…), leer = läuft allein
  serverPassword: '',     // WebSocket-Passwort des Servers
  serverChat: true,       // Chat über den Server lesen und beantworten (Twitch, YouTube, Kick)
};

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
function writeJson(file, data) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

let config = { ...DEFAULT_CONFIG, ...readJson(CONFIG_FILE, {}) };
// Version 1 hatte trigger direkt in den Einstellungen
if (!config.game) config.game = { ...JSON.parse(JSON.stringify(EUMEL_PRESET)), trigger: config.trigger || EUMEL_PRESET.trigger };
delete config.trigger;
config.game = cleanGame(config.game);
const hadFontCfg = !!(config.anim && config.anim.nameColor);
config.anim = cleanAnim(config.anim);
// Ältere Versionen: Textfarbe kam aus dem Spiel
if (!hadFontCfg && config.game.textColor) config.anim.introColor = config.anim.nameColor = config.anim.viewerColor = config.game.textColor;
writeJson(CONFIG_FILE, config);
function saveConfig() { writeJson(CONFIG_FILE, config); }

// ---------------------------------------------------------------- Sammlung
// db.users[login] = { name, total, shinies, cards: { 'Keks-Eumel': { count, shiny } }, lastDraw }
let db = readJson(DB_FILE, null);
if (!db || typeof db.users !== 'object') db = { users: {} };
db.users = Object.assign(Object.create(null), db.users);   // Namen kommen von außen
let saveTimer = null;
function saveDb() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { writeJson(DB_FILE, db); } catch (e) { console.error('Speichern fehlgeschlagen, neuer Versuch …', e.message); saveDb(); }
  }, 500);
}
function flushDb() { clearTimeout(saveTimer); writeJson(DB_FILE, db); }

function uniqueOwned(u) {
  // zählt nur Gegenstände, die es im aktuellen Spiel gibt
  return allItems().filter(i => u.cards[i.name]).length;
}

function addToCollection(login, displayName, card) {
  const u = db.users[login] || (db.users[login] = { name: displayName, total: 0, shinies: 0, cards: {}, lastDraw: 0 });
  u.name = displayName;
  u.total++;
  if (card.shiny) u.shinies++;
  const c = u.cards[card.name] || (u.cards[card.name] = { count: 0, shiny: 0 });
  c.count++;
  if (card.shiny) c.shiny++;
  u.lastDraw = Date.now();
  saveDb();
  return { isNew: c.count === 1, unique: uniqueOwned(u) };
}

// ---------------------------------------------------------------- Bilder
const IMG_EXT = ['.png', '.gif', '.webp', '.jpg', '.jpeg', '.svg'];
const MIME = { '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff': 'font/woff', '.woff2': 'font/woff2', '.webm': 'video/webm', '.mp4': 'video/mp4', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml' };
const safeFile = s => String(s).replace(/[\\/:*?"<>|]/g, '_');
// Reihenfolge: Bild mit dem Namen des Gegenstands > Bild mit dem Namen der Seltenheit > Standardbild
function imageFor(name, rarity) {
  for (const base of [name, rarity]) {
    for (const ext of IMG_EXT) {
      const f = safeFile(base) + ext;
      if (fs.existsSync(path.join(IMG_DIR, f))) return '/bilder/' + encodeURIComponent(f);
    }
  }
  return '';
}


// ---------------------------------------------------------------- Einzelne Gegenstände bearbeiten
function ownImageFile(name) {
  for (const ext of IMG_EXT) {
    const f = safeFile(name) + ext;
    if (fs.existsSync(path.join(IMG_DIR, f))) return f;
  }
  return '';
}
function itemList() {
  return allItems().map(i => {
    const f = ownImageFile(i.name);
    return { ...i, image: f ? '/bilder/' + encodeURIComponent(f) : '', ownImage: !!f };
  });
}
function findItem(name) {
  for (const t of config.game.tiers) { const i = t.items.indexOf(name); if (i >= 0) return { t, i }; }
  return null;
}
function upsertItem(body) {
  const name = String(body.name || '').trim().slice(0, 60);
  const oldName = String(body.oldName || '').trim();
  const tier = config.game.tiers[Number(body.tier)];
  if (!name) throw new Error('Bitte einen Namen eingeben.');
  if (!tier) throw new Error('Unbekannte Seltenheit.');
  if (name !== oldName && findItem(name)) throw new Error(`„${name}“ gibt es schon.`);
  if (oldName) {
    const f = findItem(oldName);
    if (!f) throw new Error(`„${oldName}“ gibt es nicht mehr.`);
    f.t.items.splice(f.i, 1);
    if (name !== oldName) {
      // Bild umbenennen
      const img = ownImageFile(oldName);
      if (img) { try { fs.renameSync(path.join(IMG_DIR, img), path.join(IMG_DIR, safeFile(name) + path.extname(img))); } catch {} }
      // Sammlungen umschreiben
      for (const u of Object.values(db.users)) {
        const c = u.cards[oldName]; if (!c) continue;
        const n = u.cards[name] || (u.cards[name] = { count: 0, shiny: 0 });
        n.count += c.count; n.shiny += c.shiny; delete u.cards[oldName];
      }
      saveDb();
    }
    // an der alten Position einfügen, falls die Stufe gleich bleibt
    if (f.t === tier) { tier.items.splice(f.i, 0, name); return name; }
  }
  tier.items.push(name);
  return name;
}
function deleteItem(name) {
  const f = findItem(name);
  if (!f) return;
  if (allItems().length === 1) throw new Error('Der letzte Gegenstand kann nicht gelöscht werden.');
  f.t.items.splice(f.i, 1);
  const img = ownImageFile(name);
  if (img) { try { fs.unlinkSync(path.join(IMG_DIR, img)); } catch {} }
}
function saveImage(baseName, dataUrl) {
  const m = /^data:image\/(png|gif|webp|jpeg|svg\+xml);base64,(.+)$/.exec(dataUrl || '');
  if (!m) throw new Error('Kein unterstütztes Bild (PNG, GIF, WEBP, JPG, SVG).');
  const ext = { png: '.png', gif: '.gif', webp: '.webp', jpeg: '.jpg', 'svg+xml': '.svg' }[m[1]];
  for (const e of IMG_EXT) { try { fs.unlinkSync(path.join(IMG_DIR, safeFile(baseName) + e)); } catch {} }
  fs.writeFileSync(path.join(IMG_DIR, safeFile(baseName) + ext), Buffer.from(m[2], 'base64'));
  return safeFile(baseName) + ext;
}
const MEDIA_EXT = { 'image/png': '.png', 'image/gif': '.gif', 'image/webp': '.webp', 'image/jpeg': '.jpg', 'image/svg+xml': '.svg', 'image/apng': '.png', 'video/webm': '.webm', 'video/mp4': '.mp4' };
function saveMedia(baseName, dataUrl) {
  const m = /^data:([\w\/+.-]+?)(;codecs=[^;]*)?;base64,(.+)$/.exec(dataUrl || '');
  const ext = m && MEDIA_EXT[m[1]];
  if (!ext) throw new Error('Nicht unterstützt. Erlaubt: WebM, MP4, GIF, PNG/APNG, WEBP, JPG, SVG.');
  for (const e of [...IMG_EXT, '.webm', '.mp4']) { try { fs.unlinkSync(path.join(IMG_DIR, safeFile(baseName) + e)); } catch {} }
  fs.writeFileSync(path.join(IMG_DIR, safeFile(baseName) + ext), Buffer.from(m[3], 'base64'));
  return safeFile(baseName) + ext;
}
function gameChanged(msg) {
  config.game = cleanGame(config.game);
  saveConfig();
  if (msg) addLog(msg);
  broadcast('config', publicConfig());
  broadcast('items', {});
}

// ---------------------------------------------------------------- Live-Verbindungen (Server-Sent Events)
const clients = new Set();
function broadcast(type, data) {
  if (type === 'config') srvEinstellungen();
  const msg = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) res.write(msg);
}
setInterval(() => { for (const res of clients) res.write(': ping\n\n'); }, 20000);

const log = [];
const LOG_FILE = path.join(DATA_DIR, 'protokoll.txt');
try { if (fs.statSync(LOG_FILE).size > 1024 * 1024) fs.renameSync(LOG_FILE, LOG_FILE + '.alt'); } catch {}
function fileLog(text) { try { fs.appendFileSync(LOG_FILE, new Date().toLocaleString('de-DE') + '  ' + text + '\r\n'); } catch {} }
process.on('uncaughtException', e => { fileLog('FEHLER: ' + (e.stack || e)); console.error(e); });
function addLog(text) {
  fileLog(text);
  const entry = { t: Date.now(), text };
  log.push(entry);
  if (log.length > 100) log.shift();
  console.log(new Date().toLocaleTimeString('de-DE'), text);
  broadcast('log', entry);
}

// ---------------------------------------------------------------- Ziehung
const cooldowns = new Map(); // login -> Zeitpunkt der letzten Ziehung

function performDraw(login, displayName, { test = false, tier, plattform = 'twitch' } = {}) {
  const card = draw(tier);
  if (!card) { addLog('Keine Ziehung möglich: keine Seltenheit mit Gewicht und Items.'); return { error: 'Keine Seltenheit hat Gewicht und Items.' }; }
  let info = { isNew: false, unique: 0 };
  if (!test) info = addToCollection(login, displayName, card);
  const g = config.game;
  const payload = {
    ...card,
    viewer: displayName,
    image: imageFor(card.name, card.rarity),
    duration: Math.max(2, Number(config.duration) || 8),
    isNew: info.isNew,
    test,
  };
  broadcast('draw', payload);
  addLog(`${test ? '[Test] ' : ''}${displayName} zieht ${card.shiny ? g.shinyLabel + ' ' : ''}${card.name} (${card.rarity})`);
  if (!test) {
    const vars = { user: displayName, item: card.name, rarity: card.rarity, shiny: card.shiny ? g.shinyLabel + ' ' : '',
      unique: info.unique, total: allItems().length, word: g.itemWord, trigger: g.trigger, shinyLabel: g.shinyLabel };
    say(fill(g.texts.drawn, vars) + (info.isNew ? fill(g.texts.newItem, vars) : ''), plattform);
    meldeZiehung(login, displayName, card, info, plattform);
  }
  return payload;
}

function handleChat(tags, message, plattform = 'twitch') {
  const g = config.game;
  const lower = message.trim().toLowerCase();
  const login = (tags.login || '').toLowerCase();
  const name = tags['display-name'] || login;
  if (!login) return;
  const baseVars = { user: name, word: g.itemWord, trigger: g.trigger, total: allItems().length, shinyLabel: g.shinyLabel };

  // Sammlungs-Befehl -> eigene Sammlung im Chat (nur mit Bot-Token sichtbar)
  if (g.collectionTrigger && lower === g.collectionTrigger.toLowerCase()) {
    const u = db.users[login];
    say(u ? fill(g.texts.collection, { ...baseVars, unique: uniqueOwned(u), draws: u.total, shinies: u.shinies })
          : fill(g.texts.empty, baseVars), plattform);
    return;
  }
  if (lower !== g.trigger.toLowerCase()) return;

  const isBroadcaster = (tags.badges || '').includes('broadcaster/');
  const cdMs = Math.max(0, Number(config.cooldown) || 0) * 60000;
  const last = cooldowns.get(login) || 0;
  const left = last + cdMs - Date.now();
  if (left > 0 && !(isBroadcaster && config.broadcasterNoCooldown)) {
    const min = Math.ceil(left / 60000);
    addLog(`${name}: Cooldown, noch ${min} Min.`);
    say(fill(g.texts.cooldown, { ...baseVars, minutes: min }), plattform);
    return;
  }
  cooldowns.set(login, Date.now());
  performDraw(login, name, { plattform });
}

// ---------------------------------------------------------------- Twitch-Chat (IRC über WebSocket)
let ws = null;
let chatStatus = 'getrennt';
let reconnectTimer = null;
let reconnectDelay = 2000;
let authed = false; // mit Token angemeldet (darf schreiben)
let sayQueue = [];

function setStatus(s) { chatStatus = s; broadcast('status', statusPayload()); }
function statusPayload() {
  const ueberServer = twitchUeberServer();
  return {
    chat: ueberServer ? `verbunden über den Server${srv.kanal ? ' mit #' + srv.kanal : ''}` : chatStatus,
    channel: config.channel || (ueberServer ? srv.kanal || 'server' : ''),
    canReply: ueberServer ? config.chatReplies : authed,
    overlays: overlayCount(), server: srv.status, serverOk: srv.bereit,
  };
}

function parseIrc(line) {
  const msg = { tags: {}, prefix: '', command: '', params: [] };
  let i = 0;
  if (line[0] === '@') {
    const sp = line.indexOf(' ');
    for (const part of line.slice(1, sp).split(';')) {
      const eq = part.indexOf('=');
      msg.tags[eq < 0 ? part : part.slice(0, eq)] = eq < 0 ? '' : part.slice(eq + 1);
    }
    i = sp + 1;
  }
  if (line[i] === ':') {
    const sp = line.indexOf(' ', i);
    msg.prefix = line.slice(i + 1, sp);
    i = sp + 1;
  }
  const rest = line.slice(i);
  const trail = rest.indexOf(' :');
  const head = trail >= 0 ? rest.slice(0, trail) : rest;
  const parts = head.split(' ').filter(Boolean);
  msg.command = parts.shift() || '';
  msg.params = parts;
  if (trail >= 0) msg.params.push(rest.slice(trail + 2));
  return msg;
}

function connectChat() {
  clearTimeout(reconnectTimer);
  if (ws) { try { ws.onclose = null; ws.close(); } catch {} ws = null; }
  authed = false;
  if (twitchUeberServer()) { setStatus('getrennt'); return; }   // Twitch kommt schon über den Server
  const channel = (config.channel || '').trim().toLowerCase().replace(/^#/, '');
  if (!channel) { setStatus('kein Kanal eingestellt'); return; }
  setStatus('verbinde …');
  const sock = new WebSocket(process.env.EUMEL_IRC_URL || 'wss://irc-ws.chat.twitch.tv:443');
  ws = sock;
  const token = (config.botToken || '').trim();
  const user = (config.botUser || '').trim().toLowerCase();
  sock.onopen = () => {
    sock.send('CAP REQ :twitch.tv/tags twitch.tv/commands');
    if (token && user) {
      sock.send('PASS ' + (token.startsWith('oauth:') ? token : 'oauth:' + token));
      sock.send('NICK ' + user);
    } else {
      sock.send('PASS SCHMOOPIIE');
      sock.send('NICK justinfan' + Math.floor(10000 + Math.random() * 80000));
    }
    sock.send('JOIN #' + channel);
  };
  sock.onmessage = ev => {
    for (const line of String(ev.data).split('\r\n')) {
      if (!line) continue;
      const m = parseIrc(line);
      switch (m.command) {
        case 'PING': sock.send('PONG :' + (m.params[0] || 'tmi.twitch.tv')); break;
        case '001': reconnectDelay = 2000; authed = !!(token && user); break;
        case 'JOIN':
          if (m.prefix.startsWith((authed ? user : 'justinfan'))) {
            setStatus('verbunden mit #' + channel);
            addLog(`Mit #${channel} verbunden${authed ? ' (Antworten im Chat aktiv)' : ' (nur lesen)'}.`);
            const q = sayQueue; sayQueue = []; q.forEach(t => say(t));
          }
          break;
        case 'NOTICE':
          addLog('Twitch: ' + (m.params[1] || ''));
          if (/authentication failed|improperly formatted auth/i.test(m.params[1] || '')) {
            addLog('Anmeldung fehlgeschlagen. Prüfe Bot-Name und Token im Dock.');
            setStatus('Anmeldung fehlgeschlagen');
          }
          break;
        case 'PRIVMSG':
          m.tags.login = m.prefix.split('!')[0];
          try { handleChat(m.tags, m.params[1] || ''); } catch (e) { console.error(e); }
          break;
        case 'RECONNECT': sock.close(); break;
      }
    }
  };
  sock.onerror = () => {};
  sock.onclose = () => {
    if (ws !== sock) return;
    ws = null; authed = false;
    setStatus(`getrennt, neuer Versuch in ${Math.round(reconnectDelay / 1000)} s`);
    reconnectTimer = setTimeout(connectChat, reconnectDelay);
    reconnectDelay = Math.min(reconnectDelay * 2, 60000);
  };
}

let lastSay = 0;
function say(text, plattform = 'twitch') {
  if (config.chatReplies && srv.bereit && config.serverChat && (plattform !== 'twitch' || srv.twitch)) {
    srvSenden({ request: 'SendMessage', id: 'chat', platform: plattform, bot: true, message: text });
    return;
  }
  if (plattform !== 'twitch') return;
  if (!config.chatReplies || !config.botToken || !config.botUser) return;
  if (!ws || !authed || ws.readyState !== 1) { if (sayQueue.length < 5) sayQueue.push(text); return; }
  // einfache Drosselung: max. 1 Nachricht pro 1,2 s
  const wait = Math.max(0, lastSay + 1200 - Date.now());
  lastSay = Date.now() + wait;
  setTimeout(() => {
    if (ws && ws.readyState === 1) ws.send(`PRIVMSG #${config.channel.toLowerCase().replace(/^#/, '')} :${text}`);
  }, wait);
}

// ---------------------------------------------------------------- Simulat-Streamer-Server (optional)
// Spricht das WebSocket-Protokoll von Streamer.bot. Ohne Adresse passiert hier nichts. Fällt der Server
// aus, liest das Programm den Twitch-Chat wieder selbst mit.
const srv = { ws: null, status: 'aus', bereit: false, twitch: false, kanal: '', timer: null, puls: null, wartet: 0, pause: 2000, fehler: '', stand: '' };
const SERVER_CHAT = { Twitch: ['ChatMessage'], YouTube: ['Message'], Kick: ['ChatMessage'] };

function twitchUeberServer() { return srv.bereit && srv.twitch && config.serverChat; }
function serverAdresse(text) {
  let u = String(text || '').trim();
  if (!u) return '';
  u = u.replace(/^http(s?):\/\//i, 'ws$1://');
  if (!/^wss?:\/\//i.test(u)) u = 'ws://' + u;
  let url;
  try { url = new URL(u); } catch { throw new Error('Die Adresse des Servers ist ungültig.'); }
  url.hash = '';
  return url.href;
}
function srvSenden(daten) {
  if (srv.ws && srv.ws.readyState === 1) srv.ws.send(JSON.stringify(daten));
}
function srvStatus(s) { srv.status = s; broadcast('status', statusPayload()); }

function connectServer() {
  clearTimeout(srv.timer);
  srvTrennen();
  srv.fehler = '';
  if (!config.serverUrl) { srvStatus('aus'); return; }
  srvStatus('verbinde …');
  let sock;
  try { sock = new WebSocket(config.serverUrl); } catch (e) { srvStatus('Adresse ungültig'); return; }
  srv.ws = sock;
  // Antwortet niemand, nicht ewig warten
  srv.puls = setTimeout(() => srvWeg(sock), 10000);
  sock.onmessage = ev => {
    if (srv.ws !== sock) return;
    let d;
    try { d = JSON.parse(ev.data); } catch { return; }
    try { srvNachricht(sock, d); } catch (e) { console.error(e); }
  };
  sock.onerror = () => {};
  sock.onclose = () => srvWeg(sock);
}
function srvTrennen() {
  clearTimeout(srv.puls); clearInterval(srv.puls);
  const alt = srv.ws;
  Object.assign(srv, { ws: null, puls: null, bereit: false, twitch: false, kanal: '', wartet: 0, stand: '' });
  if (alt) { alt.onclose = alt.onmessage = null; try { alt.close(); } catch {} }
}
function srvWeg(sock) {
  if (srv.ws !== sock) return;
  const war = srv.bereit;
  srvTrennen();
  if (war) { srv.pause = 2000; addLog('Verbindung zum Server getrennt.'); }
  srvStatus(srv.fehler || `getrennt, neuer Versuch in ${Math.round(srv.pause / 1000)} s`);
  srv.timer = setTimeout(connectServer, srv.pause);
  srv.pause = Math.min(srv.pause * 2, 60000);
  chatQuelle();
}
// Twitch entweder über den Server oder selbst lesen, nie beides (sonst zählt jede Nachricht doppelt)
function chatQuelle() {
  if (twitchUeberServer()) {
    clearTimeout(reconnectTimer);
    if (ws) connectChat(); else broadcast('status', statusPayload());
  } else if (!ws) { reconnectDelay = 2000; connectChat(); }
  else broadcast('status', statusPayload());
}

function srvNachricht(sock, d) {
  if (d.request === 'Hello') {
    const a = d.authentication;
    if (!a) return srvAnfang();
    if (!config.serverPassword) { srv.fehler = 'Der Server verlangt ein Passwort'; return srvWeg(sock); }
    const h = s => crypto.createHash('sha256').update(s).digest('base64');
    return srvSenden({ request: 'Authenticate', id: 'auth', authentication: h(h(config.serverPassword + a.salt) + a.challenge) });
  }
  if (d.id === 'auth') {
    if (d.status === 'ok') return srvAnfang();
    srv.fehler = 'Passwort des Servers stimmt nicht';
    return srvWeg(sock);
  }
  if (d.id === 'kanal') {
    srv.wartet = 0;
    const b = d.platforms && d.platforms.twitch;
    const kanal = b ? String(b.broadcastUserName || b.login || b.userLogin || b.name || '').toLowerCase() : '';
    const neu = !srv.bereit, war = srv.twitch;
    srv.twitch = !!b; srv.kanal = kanal;
    if (neu) {
      clearTimeout(srv.puls);
      srv.puls = setInterval(srvPuls, 30000);
      srv.bereit = true; srv.pause = 2000;
      srvStatus('verbunden');
      addLog('Mit dem Server verbunden.');
      if (config.serverChat && kanal && config.channel && kanal !== config.channel) addLog(`Achtung: Der Server gehört zu #${kanal}, hier ist #${config.channel} eingestellt.`);
      srvStand();
      srvEinstellungen();
    }
    if (neu || war !== srv.twitch) chatQuelle();
    return;
  }
  if (d.id === 'chat' && d.status === 'error') return addLog('Der Server konnte die Antwort nicht in den Chat schreiben: ' + (d.error || ''));
  if (!d.event || !srv.bereit) return;
  const { source, type } = d.event, data = d.data || {};
  if (source === 'Tools' && type === 'EinstellungenAendern') return srvAendern(data);
  if (source === 'General' && type === 'Custom') return srvBefehl(data.chatcollection);
  if (config.serverChat && SERVER_CHAT[source] && SERVER_CHAT[source].includes(type)) {
    if (source === 'Twitch' && !srv.twitch) return;
    const m = data.message || {}, u = data.user || {};
    const login = m.username || u.login;
    if (!login) return;
    // Rolle 4 = Kanalinhaber, wie bei Streamer.bot
    const chef = m.isBroadcaster === true || Number(m.role) === 4;
    handleChat({ login, 'display-name': m.displayName || u.name || login, badges: chef ? 'broadcaster/1' : '' },
      String(m.message ?? data.text ?? ''), source.toLowerCase());
  }
}
function srvAnfang() {
  srvSenden({ request: 'Subscribe', id: 'abo', events: { General: ['Custom'], ...(config.serverChat ? SERVER_CHAT : {}) } });
  srvSenden({ request: 'GetBroadcaster', id: 'kanal' });
}
// Lebenszeichen, nebenbei erfährt das Programm, ob Twitch am Server angemeldet ist
function srvPuls() {
  if (srv.wartet++ > 0) return srvWeg(srv.ws);
  srvSenden({ request: 'GetBroadcaster', id: 'kanal' });
}
// Zeigt sich auf dem Server unter „Dienste“
function srvStand() {
  if (!srv.bereit) return;
  const stand = config.game.name + (overlayCount() ? ', Overlay aktiv' : ', Overlay nicht geöffnet');
  if (stand === srv.stand) return;
  srv.stand = stand;
  srvSenden({ request: 'ToolAnmelden', id: 'tool', tool: 'chat_collection', name: 'Chat-Collection', version: VERSION, stand });
}
// Einstellungen, die man auf dem Server im Reiter des Programms ändern kann. Nur was hier steht, geht zum
// Server, und nur das nimmt das Programm von dort an. Tokens, Port, Dateien und die Verbindung zum Server
// bleiben im Programm, ebenso die Items: Bilder und die Sammlungen der Zuschauer hängen an ihren Namen.
// Jede Zeile: [Pfad in config, Art, deutsch, englisch, weitere Angaben]
function einstellungsGruppen() {
  const text = (de, en) => ({ de, en });
  const hilfe = (de, en) => ({ hilfe: text(de, en) });
  const sek = { einheit: 's' }, ms = { einheit: 'ms', min: 0, max: 5000, schritt: 1 }, proz = { einheit: '%' };
  const auswahl = l => ({ optionen: l.map(([id, de, en]) => ({ id, name: text(de, en) })) });
  const stufen = config.game.tiers.flatMap((t, i) => [
    [`game.tiers.${i}.name`, 'text', `Seltenheit ${i + 1}: Name`, `Rarity ${i + 1}: name`],
    [`game.tiers.${i}.weight`, 'zahl', `Seltenheit ${i + 1}: Gewicht`, `Rarity ${i + 1}: weight`, { min: 0, ...hilfe(`Items: ${t.items.length}`, `Items: ${t.items.length}`) }],
    [`game.tiers.${i}.color`, 'farbe', `Seltenheit ${i + 1}: Farbe`, `Rarity ${i + 1}: color`],
  ]);
  const schrift = [['intro', 'Text über der Box', 'Text above the box', 'introColor'], [null, 'Zuschauername darin', 'Viewer name in it', 'introUserColor'], ['rarity', 'Seltenheit', 'Rarity', null],
    ['name', 'Name des Items', 'Item name', 'nameColor'], ['viewer', 'Zuschauer auf der Karte', 'Viewer on the card', 'viewerColor'], ['new', 'Neu-Hinweis', '“New” label', null], ['shiny', 'Shiny-Hinweis', 'Shiny label', null]].flatMap(([groesse, de, en, farbe]) => [
    ...(groesse ? [[`anim.${groesse}Size`, 'zahl', `${de}: Größe`, `${en}: size`, { min: 6, max: 200, einheit: 'px' }]] : []),
    ...(farbe ? [[`anim.${farbe}`, 'farbe', `${de}: Farbe`, `${en}: color`]] : []),
  ]);
  const gruppen = [
    ['Allgemein', 'General', [
      ['channel', 'text', 'Twitch-Kanal', 'Twitch channel'],
      ['cooldown', 'zahl', 'Cooldown pro Zuschauer', 'Cooldown per viewer', { min: 0, einheit: 'min' }],
      ['broadcasterNoCooldown', 'schalter', 'Streamer ohne Cooldown', 'No cooldown for the streamer'],
      ['duration', 'zahl', 'Anzeigedauer der Karte', 'How long the card is shown', { min: 2, ...sek }],
      ['sound', 'schalter', 'Töne im Overlay', 'Sounds in the overlay'],
      ['volume', 'zahl', 'Lautstärke', 'Volume', { min: 0, max: 100, ...proz }],
      ['chatReplies', 'schalter', 'Im Chat antworten', 'Reply in chat'],
      ['botToken', 'geheim', 'OAuth-Token für Antworten ohne Server', 'OAuth token for replies without the server', { gesetzt: !!config.botToken }],
    ]],
    ['Spiel', 'Game', [
      ['game.name', 'text', 'Name des Spiels', 'Name of the game'],
      ['game.itemWord', 'text', 'Ein Gegenstand heißt', 'An item is called'],
      ['game.trigger', 'text', 'Chat-Befehl zum Ziehen', 'Chat command for drawing'],
      ['game.collectionTrigger', 'text', 'Chat-Befehl für die Sammlung', 'Chat command for the collection', hilfe('leer = aus', 'empty = off')],
      ['game.symbol', 'text', 'Symbol ohne Bild', 'Symbol without image'],
      ['game.shinyChance', 'zahl', 'Shiny-Chance', 'Shiny chance', { min: 0, max: 100, ...proz }],
      ['game.shinyLabel', 'text', 'Bezeichnung für Shiny', 'Name for shiny'],
      ['game.newLabel', 'text', 'Hinweis bei neuem Gegenstand', 'Label for a new item', hilfe('leer = aus', 'empty = off')],
      ['game.accent', 'farbe', 'Farbe der Box und Karte', 'Color of the box and card'],
      ['game.textColor', 'farbe', 'Schriftfarbe', 'Text color'],
    ]],
    ['Seltenheiten', 'Rarities', stufen, 'Gewicht = wie oft diese Stufe gezogen wird, im Verhältnis zu den anderen. Neue Stufen, Items und Bilder legst du im Programm an.', 'Weight = how often this tier is drawn in relation to the others. New tiers, items and images are added in the program.'],
    ['Chat-Antworten', 'Chat replies', [
      ['game.texts.drawn', 'text', 'Nach dem Ziehen', 'After drawing'], ['game.texts.newItem', 'text', 'Zusatz, wenn neu', 'Addition if new'], ['game.texts.cooldown', 'text', 'Cooldown', 'Cooldown'],
      ['game.texts.collection', 'text', 'Sammlung', 'Collection'], ['game.texts.empty', 'text', 'Sammlung leer', 'Collection empty'],
    ], 'Platzhalter: {user} {item} {rarity} {shiny} {unique} {total} {minutes} {draws} {shinies} {word} {trigger} {shinyLabel}', 'Placeholders: {user} {item} {rarity} {shiny} {unique} {total} {minutes} {draws} {shinies} {word} {trigger} {shinyLabel}'],
    ['Animation', 'Animation', [
      ['anim.box', 'auswahl', 'Box', 'Box', auswahl([['truhe', 'Truhe (eingebaut)', 'Chest (built-in)'], ['bild', 'Eigene Truhe (Bild oder Video)', 'Your own chest (image or video)'], ['keine', 'Keine Box (nur Karte)', 'No box (card only)']])],
      ['anim.introText', 'text', 'Text über der Box', 'Text above the box', hilfe('{user} = Zuschauer, leer = kein Text', '{user} = viewer, empty = no text')],
      ['anim.scale', 'zahl', 'Größe', 'Size', { min: 20, max: 300, ...proz }],
      ['anim.posX', 'zahl', 'Position waagerecht', 'Horizontal position', { min: 0, max: 100, ...proz }],
      ['anim.posY', 'zahl', 'Position senkrecht', 'Vertical position', { min: 0, max: 100, ...proz }],
      ['anim.dropMs', 'zahl', 'Einflug der Box', 'Box fly-in', ms],
      ['anim.shakeSec', 'zahl', 'Rütteln', 'Shaking', { min: 0, max: 10, ...sek }],
      ['anim.revealAt', 'zahl', 'Eigene Truhe: Karte erscheint nach', 'Your own chest: card appears after', { min: 0, max: 30, ...sek, ...hilfe('0 = am Ende vom Öffnen-Clip', '0 = at the end of the opening clip') }],
      ['anim.shakeCustom', 'schalter', 'Eigene Truhe zusätzlich rütteln', 'Shake your own chest additionally'],
      ['anim.boxSound', 'schalter', 'Ton aus den Videos', 'Sound from the videos'],
      ['anim.confetti', 'zahl', 'Konfetti', 'Confetti', { min: 0, max: 300, ...proz }],
      ['anim.exitStyle', 'auswahl', 'Abgang der Karte', 'Card exit', auswahl([['fade', 'Ausblenden', 'Fade out'], ['up', 'Nach oben', 'Upwards'], ['down', 'Nach unten', 'Downwards'], ['left', 'Nach links', 'To the left'], ['right', 'Nach rechts', 'To the right'], ['shrink', 'Schrumpfen', 'Shrink'], ['spin', 'Wegdrehen', 'Spin away']])],
      ['anim.exitMs', 'zahl', 'Dauer des Abgangs', 'Exit duration', ms],
      ['anim.gapMs', 'zahl', 'Pause zwischen Ziehungen', 'Pause between draws', { ...ms, max: 10000 }],
      ...[['cardBg', 'Kartenhintergrund anzeigen', 'Show card background'], ['rarityScaling', 'Seltene Stufen länger und größer', 'Rare tiers longer and larger'], ['roulette', 'Farbwechsel beim Rütteln', 'Color change while shaking'],
        ['flash', 'Lichtblitz', 'Flash of light'], ['rays', 'Lichtstrahlen', 'Light rays'], ['ring', 'Druckwelle', 'Shock wave'], ['screenShake', 'Bild wackelt (sehr selten)', 'Screen shakes (very rare)'],
        ['sparkle', 'Glitzer (selten und Shiny)', 'Sparkle (rare and shiny)'], ['flip', 'Karte umdrehen', 'Flip card'], ['float', 'Karte schwebt', 'Card floats']].map(([k, de, en]) => [`anim.${k}`, 'schalter', de, en]),
    ]],
    ['Schriften', 'Fonts', [
      ['anim.fontFamily', 'text', 'Schriftart', 'Font', hilfe('Muss auf dem PC mit OBS installiert sein. Eine eigene Schriftdatei hat Vorrang.', 'Must be installed on the PC running OBS. Your own font file takes precedence.')],
      ['anim.fontBold', 'schalter', 'Alles fett', 'Everything bold'],
      ['anim.rarityUpper', 'schalter', 'Seltenheit in Großbuchstaben', 'Rarity in capitals'],
      ['anim.textShadow', 'auswahl', 'Schatten/Kontur', 'Shadow/outline', auswahl([['0', 'aus', 'off'], ['1', 'leicht', 'light'], ['2', 'normal', 'normal'], ['3', 'stark', 'strong']])],
      ...schrift,
    ]],
  ];
  return gruppen.map(([de, en, felder, hDe, hEn]) => ({ titel: text(de, en), ...(hDe ? hilfe(hDe, hEn) : {}),
    felder: felder.map(([id, art, nDe, nEn, extra]) => {
      const wert = art === 'geheim' ? null : pfad(config, id);
      return { id, art, name: text(nDe, nEn), wert: art === 'auswahl' ? String(wert) : wert, ...extra };
    }) }));
}
const pfad = (o, id) => id.split('.').reduce((x, k) => x?.[k], o);

function srvEinstellungen(antwort) {
  if (srv.bereit) srvSenden({ request: 'ToolEinstellungen', id: 'einstellungen', aenderbar: true, gruppen: einstellungsGruppen(), ...antwort });
}
function srvAendern({ nr, werte }) {
  if (!werte || typeof werte !== 'object') return;
  try {
    const felder = new Map(einstellungsGruppen().flatMap(g => g.felder).map(f => [f.id, f]));
    const neu = structuredClone({ ...config });
    for (const [id, w] of Object.entries(werte)) {
      const f = felder.get(id), typ = f && ({ zahl: 'number', schalter: 'boolean' }[f.art] || 'string');
      if (!f || f.art === 'geheim' || typeof w !== typ) throw new Error(`Ungültige Einstellung: ${id}`);
      const k = id.split('.'), letzter = k.pop(), ziel = k.reduce((x, y) => x[y], neu);
      ziel[letzter] = typeof ziel[letzter] === 'number' ? Number(w) : w;
    }
    // dieselben Grenzen wie im Programm
    neu.channel = neu.channel.trim().replace(/^#/, '').toLowerCase();
    neu.cooldown = Math.max(0, neu.cooldown || 0);
    neu.duration = Math.max(2, neu.duration || 8);
    neu.volume = Math.min(100, Math.max(0, neu.volume || 0));
    if (!neu.game.tiers.some(t => t.items.length && t.weight > 0)) throw new Error('Mindestens eine Seltenheit braucht Gewicht und Items.');
    neu.game = cleanGame(neu.game);
    neu.anim = cleanAnim(neu.anim);
    const kanal = config.channel;
    config = neu;
    saveConfig();
    if (kanal !== config.channel) connectChat();
  } catch (e) { return srvEinstellungen({ antwort: nr, fehler: e.message }); }
  // zuerst die Antwort, broadcast meldet danach denselben Stand noch einmal
  srvEinstellungen({ antwort: nr });
  addLog('Einstellungen vom Server übernommen.');
  broadcast('config', publicConfig());
  broadcast('items', {});
  srvStand();
}

// Steuerung aus Actions und Kanalpunkten: {"chatcollection": {"cmd": "ziehen", "login": "anna"}}
function srvBefehl(b) {
  if (typeof b === 'string') b = { cmd: b };
  if (!b || typeof b !== 'object') return;
  const wer = String(b.login || b.user || '').trim().replace(/^@/, '').slice(0, 60);
  if (b.cmd === 'ziehen') {
    if (!wer) return addLog('Ziehung vom Server ohne Zuschauer, übersprungen.');
    const login = wer.toLowerCase();
    const [name, plattform] = login.split('@');
    const alt = Object.hasOwn(db.users, login) ? db.users[login].name : '';
    performDraw(login, String(b.name || alt || name).slice(0, 60), { plattform: ['youtube', 'kick'].includes(plattform) ? plattform : 'twitch' });
  } else if (b.cmd === 'test') performDraw('test', wer.split('@')[0] || 'Test-Zuschauer', { test: true });
  else if (b.cmd === 'entfernen') { broadcast('clear', {}); addLog('Overlay geleert.'); }
}
// Ziehungen als Code-Trigger melden, darauf kann eine Action reagieren
function meldeZiehung(login, name, card, info, plattform) {
  if (!srv.bereit) return;
  const total = allItems().length, u = db.users[login];
  const args = { user: name, userName: login, item: card.name, rarity: card.rarity, shiny: card.shiny, isNew: info.isNew,
    unique: info.unique, total, draws: u.total, collection: config.game.name, chatPlattform: plattform };
  const melde = n => srvSenden({ request: 'ExecuteCodeTrigger', id: 'trigger', triggerName: 'chatcollection_' + n, args });
  melde('draw');
  if (info.isNew) melde('new');
  if (card.shiny) melde('shiny');
  if (info.isNew && info.unique === total) melde('complete');
}

// ---------------------------------------------------------------- HTTP
function overlayCount() { let n = 0; for (const r of clients) if (r.isOverlay) n++; return n; }

function sendJson(res, data, code = 200) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}
function readBody(req, limit = 8 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('zu groß')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

function publicConfig() {
  const { botToken, serverPassword, ...rest } = config;
  const url = f => (f && fs.existsSync(path.join(IMG_DIR, f)) ? '/bilder/' + encodeURIComponent(f) : '');
  const anim = { ...config.anim, boxUrl: url(config.anim.boxFile), boxOpenUrl: url(config.anim.boxOpenFile), fontUrl: url(config.anim.fontFile) };
  return { ...rest, activePort: server.address()?.port || config.port, anim, animDefaults: ANIM_DEFAULTS, version: VERSION, dataDir: DATA_DIR, hasToken: !!botToken, hasServerPassword: !!serverPassword, figureUrl: config.figureFile ? '/bilder/' + encodeURIComponent(config.figureFile) : '' };
}

function collectionSummary() {
  return Object.entries(db.users)
    .map(([login, u]) => ({ login, name: u.name, total: u.total, shinies: u.shinies, unique: uniqueOwned(u), lastDraw: u.lastDraw }))
    .sort((a, b) => b.unique - a.unique || b.total - a.total);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;
  try {
    // Fremde Webseiten dürfen hier nichts auslösen
    if (req.method === 'POST' && req.headers.origin && req.headers.origin !== 'http://' + req.headers.host) return sendJson(res, { error: 'nicht erlaubt' }, 403);
    if (req.method === 'GET' && (p === '/' || p === '/dock')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(asset('dock.html'));
    }
    if (req.method === 'GET' && p === '/hilfe') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(asset(istEnglisch(req) ? 'hilfe.en.html' : 'hilfe.html'));
    }
    if (req.method === 'GET' && p === '/sprache.js') {
      res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(asset('sprache.js'));
    }
    if (req.method === 'GET' && p === '/app') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(asset('dock.html'));
    }
    if (req.method === 'POST' && p === '/api/quit') {
      sendJson(res, { ok: true });
      addLog('Programm wird beendet.');
      return setTimeout(shutdown, 300);
    }
    if (req.method === 'POST' && p === '/api/restart') {
      // Exit-Code 3 = das Startprogramm startet den Server neu (z. B. nach Port-Wechsel)
      sendJson(res, { ok: true, managed: !!process.env.EUMEL_PARENT_PID });
      addLog('Programm wird neu gestartet.');
      return setTimeout(() => shutdown(3), 300);
    }
    if (req.method === 'POST' && p === '/api/open-window') {
      openWindow();
      return sendJson(res, { ok: true });
    }
    if (req.method === 'GET' && p === '/overlay') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(asset('overlay.html'));
    }
    if (req.method === 'GET' && p === '/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.isOverlay = url.searchParams.get('rolle') === 'overlay';
      res.isGui = url.searchParams.get('rolle') === 'gui';
      if (res.isGui) guiSeen();
      res.write('retry: 2000\n\n');
      clients.add(res);
      res.write(`event: status\ndata: ${JSON.stringify(statusPayload())}\n\n`);
      broadcast('status', statusPayload());
      if (res.isOverlay) srvStand();
      req.on('close', () => { clients.delete(res); broadcast('status', statusPayload()); if (res.isOverlay) srvStand(); if (res.isGui) guiMaybeGone(); });
      return;
    }
    if (req.method === 'GET' && p.startsWith('/bilder/')) {
      const file = path.basename(decodeURIComponent(p.slice(8)));
      const full = path.join(IMG_DIR, file);
      const ext = path.extname(file).toLowerCase();
      if (!MIME[ext] || !fs.existsSync(full)) { res.writeHead(404); return res.end(); }
      const size = fs.statSync(full).size;
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (range) {
        let start = range[1] ? Number(range[1]) : size - Number(range[2]);
        let end = range[1] && range[2] ? Number(range[2]) : size - 1;
        start = Math.max(0, start); end = Math.min(size - 1, end);
        res.writeHead(206, { 'Content-Type': MIME[ext], 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
        return fs.createReadStream(full, { start, end }).pipe(res);
      }
      res.writeHead(200, { 'Content-Type': MIME[ext], 'Content-Length': size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
      return fs.createReadStream(full).pipe(res);
    }
    if (req.method === 'GET' && p === '/api/state') {
      return sendJson(res, { version: VERSION, config: publicConfig(), status: statusPayload(), log, itemCount: allItems().length, preset: EUMEL_PRESET });
    }
    if (req.method === 'GET' && p === '/api/collection') {
      return sendJson(res, { users: collectionSummary(), itemCount: allItems().length });
    }
    if (req.method === 'GET' && p === '/api/user') {
      const login = (url.searchParams.get('login') || '').toLowerCase();
      const u = db.users[login];
      if (!u) return sendJson(res, { error: 'unbekannt' }, 404);
      const list = allItems().map(e => ({ ...e, count: u.cards[e.name]?.count || 0, shiny: u.cards[e.name]?.shiny || 0 }));
      return sendJson(res, { login, name: u.name, total: u.total, shinies: u.shinies, cards: list });
    }
    if (req.method === 'POST' && p === '/api/settings') {
      const body = await readBody(req, 64 * 1024);
      let serverUrl = config.serverUrl;
      if (typeof body.serverUrl === 'string') {
        try { serverUrl = serverAdresse(body.serverUrl); } catch (e) { return sendJson(res, { error: e.message }, 400); }
      }
      const serverVorher = JSON.stringify([config.serverUrl, config.serverPassword, config.serverChat]);
      config.serverUrl = serverUrl;
      if (typeof body.serverPassword === 'string' && body.serverPassword) config.serverPassword = body.serverPassword;
      if (body.clearServerPassword || !serverUrl) config.serverPassword = '';
      if (typeof body.serverChat === 'boolean') config.serverChat = body.serverChat;
      const before = { channel: config.channel, botUser: config.botUser, botToken: config.botToken };
      if (typeof body.channel === 'string') config.channel = body.channel.trim().replace(/^#/, '').toLowerCase();
      if (body.cooldown !== undefined) config.cooldown = Math.max(0, Number(body.cooldown) || 0);
      if (body.duration !== undefined) config.duration = Math.max(2, Number(body.duration) || 8);
      if (typeof body.botUser === 'string') config.botUser = body.botUser.trim().toLowerCase();
      if (typeof body.botToken === 'string' && body.botToken.trim()) config.botToken = body.botToken.trim();
      if (body.clearToken) config.botToken = '';
      if (typeof body.chatReplies === 'boolean') config.chatReplies = body.chatReplies;
      if (body.port !== undefined) {
        const port = Math.round(Number(body.port));
        if (!(port >= 1024 && port <= 65535)) return sendJson(res, { error: 'Port muss zwischen 1024 und 65535 liegen.' }, 400);
        if (port !== config.port) { config.port = port; addLog(`Port ${port} gespeichert, wird nach dem Neustart verwendet.`); }
      }
      if (typeof body.sound === 'boolean') config.sound = body.sound;
      if (body.volume !== undefined) config.volume = Math.min(100, Math.max(0, Number(body.volume) || 0));
      if (typeof body.broadcasterNoCooldown === 'boolean') config.broadcasterNoCooldown = body.broadcasterNoCooldown;
      saveConfig();
      if (before.channel !== config.channel || before.botUser !== config.botUser || before.botToken !== config.botToken) connectChat();
      if (serverVorher !== JSON.stringify([config.serverUrl, config.serverPassword, config.serverChat])) {
        srv.pause = 2000; connectServer(); chatQuelle();
      }
      addLog('Einstellungen gespeichert.');
      broadcast('config', publicConfig());
      return sendJson(res, { ok: true, config: publicConfig() });
    }
    if (req.method === 'GET' && p === '/api/items') {
      return sendJson(res, { items: itemList(), tiers: config.game.tiers.map((t, i) => ({ index: i, name: t.name, color: t.color })) });
    }
    if (req.method === 'POST' && p === '/api/item') {
      const body = await readBody(req);
      try {
        const name = upsertItem(body);
        if (body.dataUrl) saveImage(name, body.dataUrl);
        if (body.removeImage) { const img = ownImageFile(name); if (img) fs.unlinkSync(path.join(IMG_DIR, img)); }
        gameChanged(body.oldName ? (body.oldName !== name ? `${body.oldName} heißt jetzt ${name}.` : `${name} gespeichert.`) : `${name} hinzugefügt.`);
        return sendJson(res, { ok: true, name, config: publicConfig() });
      } catch (e) { return sendJson(res, { error: e.message }, 400); }
    }
    if (req.method === 'POST' && p === '/api/item-image') {
      const body = await readBody(req);
      try {
        if (!findItem(body.name)) throw new Error('Unbekannter Gegenstand.');
        if (body.remove) { const img = ownImageFile(body.name); if (img) fs.unlinkSync(path.join(IMG_DIR, img)); }
        else saveImage(body.name, body.dataUrl);
        broadcast('items', {});
        addLog(`Bild für ${body.name} ${body.remove ? 'entfernt' : 'gespeichert'}.`);
        return sendJson(res, { ok: true });
      } catch (e) { return sendJson(res, { error: e.message }, 400); }
    }
    if (req.method === 'POST' && p === '/api/item-delete') {
      const body = await readBody(req, 4096);
      try { deleteItem(body.name); gameChanged(`${body.name} gelöscht.`); return sendJson(res, { ok: true, config: publicConfig() }); }
      catch (e) { return sendJson(res, { error: e.message }, 400); }
    }
    if (req.method === 'POST' && p === '/api/anim') {
      const body = await readBody(req, 90 * 1024 * 1024);
      if (body.reset) config.anim = cleanAnim({ boxFile: config.anim.boxFile, boxOpenFile: config.anim.boxOpenFile, fontFile: config.anim.fontFile });
      else config.anim = cleanAnim({ ...config.anim, ...(body.anim || {}) });
      try {
        if (body.boxDataUrl) config.anim.boxFile = saveMedia('_box', body.boxDataUrl);
        if (body.boxOpenDataUrl) config.anim.boxOpenFile = saveMedia('_box_oeffnen', body.boxOpenDataUrl);
        if (body.fontDataUrl) {
          const ext = path.extname(String(body.fontName || '')).toLowerCase();
          if (!['.ttf', '.otf', '.woff', '.woff2'].includes(ext)) throw new Error('Schrift bitte als TTF, OTF, WOFF oder WOFF2.');
          const b64 = String(body.fontDataUrl).split(',')[1] || '';
          for (const e of ['.ttf', '.otf', '.woff', '.woff2']) { try { fs.unlinkSync(path.join(IMG_DIR, '_schrift' + e)); } catch {} }
          fs.writeFileSync(path.join(IMG_DIR, '_schrift' + ext), Buffer.from(b64, 'base64'));
          config.anim.fontFile = '_schrift' + ext;
        }
      } catch (e) { return sendJson(res, { error: e.message }, 400); }
      if (body.removeBox && config.anim.boxFile) { try { fs.unlinkSync(path.join(IMG_DIR, config.anim.boxFile)); } catch {} config.anim.boxFile = ''; }
      if (body.removeFont && config.anim.fontFile) { try { fs.unlinkSync(path.join(IMG_DIR, config.anim.fontFile)); } catch {} config.anim.fontFile = ''; }
      if (body.removeBoxOpen && config.anim.boxOpenFile) { try { fs.unlinkSync(path.join(IMG_DIR, config.anim.boxOpenFile)); } catch {} config.anim.boxOpenFile = ''; }
      saveConfig();
      broadcast('config', publicConfig());
      if (!body.quiet) addLog('Animation gespeichert.');
      return sendJson(res, { ok: true, config: publicConfig() });
    }
    if (req.method === 'POST' && p === '/api/clear') {
      broadcast('clear', {});
      addLog('Overlay geleert.');
      return sendJson(res, { ok: true });
    }
    if (req.method === 'POST' && p === '/api/reload-overlay') {
      broadcast('reload', {});
      addLog('Overlay neu geladen.');
      return sendJson(res, { ok: true });
    }
    if (req.method === 'POST' && p === '/api/game') {
      const body = await readBody(req, 512 * 1024);
      config.game = cleanGame(body.preset === 'eumel' ? EUMEL_PRESET : body.game, config.game);
      saveConfig();
      broadcast('items', {});
      addLog(`Spiel gespeichert: ${config.game.name} (${allItems().length} Gegenstände, ${config.game.tiers.length} Seltenheiten).`);
      broadcast('config', publicConfig());
      srvStand();
      return sendJson(res, { ok: true, config: publicConfig() });
    }
    if (req.method === 'POST' && p === '/api/figure') {
      const body = await readBody(req);
      if (body.remove) {
        config.figureFile = '';
      } else {
        const m = /^data:image\/(png|gif|webp|jpeg|svg\+xml);base64,(.+)$/.exec(body.dataUrl || '');
        if (!m) return sendJson(res, { error: 'Kein unterstütztes Bild (PNG, GIF, WEBP, JPG, SVG).' }, 400);
        const ext = { png: '.png', gif: '.gif', webp: '.webp', jpeg: '.jpg', 'svg+xml': '.svg' }[m[1]];
        for (const e of IMG_EXT) { try { fs.unlinkSync(path.join(IMG_DIR, '_standard' + e)); } catch {} }
        fs.writeFileSync(path.join(IMG_DIR, '_standard' + ext), Buffer.from(m[2], 'base64'));
        config.figureFile = '_standard' + ext;
      }
      saveConfig();
      broadcast('config', publicConfig());
      addLog(config.figureFile ? 'Eumel-Bild gespeichert.' : 'Eumel-Bild entfernt.');
      return sendJson(res, { ok: true, config: publicConfig() });
    }
    if (req.method === 'POST' && p === '/api/test') {
      const body = await readBody(req, 4096).catch(() => ({}));
      const tier = body.tier === 'shiny' ? 'shiny' : (body.tier === '' || body.tier == null ? undefined : Number(body.tier));
      return sendJson(res, performDraw('test', 'Test-Zuschauer', { test: true, tier }));
    }
    if (req.method === 'POST' && p === '/api/reset-cooldowns') {
      cooldowns.clear();
      addLog('Alle Cooldowns zurückgesetzt.');
      return sendJson(res, { ok: true });
    }
    if (req.method === 'POST' && p === '/api/reconnect') {
      reconnectDelay = 2000; connectChat();
      return sendJson(res, { ok: true });
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Nicht gefunden');
  } catch (e) {
    console.error(e);
    sendJson(res, { error: String(e.message || e) }, 500);
  }
});

// ---------------------------------------------------------------- Programmfenster
// Das Fenster ist die /app-Seite, geöffnet als App-Fenster (Microsoft Edge oder Chrome, ohne Adressleiste).
// Wird das Fenster geschlossen, beendet sich das Programm.
const { spawn } = require('node:child_process');
function findBrowser() {
  if (process.platform !== 'win32') return null;
  const roots = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
  const rel = ['Microsoft\\Edge\\Application\\msedge.exe', 'Google\\Chrome\\Application\\chrome.exe'];
  for (const r of rel) for (const root of roots) {
    const f = path.join(root, r);
    if (fs.existsSync(f)) return f;
  }
  return null;
}
function openWindow(port = config.port) {
  const url = `http://127.0.0.1:${port}/app`;
  const browser = findBrowser();
  try {
    if (browser) {
      spawn(browser, [`--app=${url}`, `--user-data-dir=${path.join(DATA_DIR, 'fenster')}`, '--window-size=1100,780',
        '--no-first-run', '--no-default-browser-check', '--disable-features=Translate'], { detached: true, stdio: 'ignore' }).unref();
    } else if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    } else {
      console.log('Programmfenster: ' + url);
    }
  } catch (e) { console.error('Fenster konnte nicht geöffnet werden:', e.message); }
}
let guiEverSeen = false, guiTimer = null;
function guiSeen() { guiEverSeen = true; clearTimeout(guiTimer); }
function guiMaybeGone() {
  clearTimeout(guiTimer);
  guiTimer = setTimeout(() => {
    for (const r of clients) if (r.isGui) return;
    if (guiEverSeen && !process.env.EUMEL_NO_WINDOW) { console.log('Programmfenster geschlossen, beende.'); shutdown(); }
  }, 6000);
}

server.on('error', async e => {
  if (e.code === 'EADDRINUSE') {
    // Läuft schon? Dann nur das Fenster der laufenden Instanz öffnen.
    try {
      const r = await fetch(`http://127.0.0.1:${config.port}/api/state`);
      const j = await r.json();
      if (j && j.itemCount !== undefined) { if (!process.env.EUMEL_NO_WINDOW) openWindow(); setTimeout(() => process.exit(0), 500); return; }
    } catch {}
    console.error(`Port ${config.port} ist schon belegt. In daten/einstellungen.json einen anderen "port" eintragen.`);
  } else console.error(e);
  setTimeout(() => process.exit(1), 1000);
});

server.listen(config.port, '127.0.0.1', () => {
  const base = `http://127.0.0.1:${config.port}`;
  console.log(`Eumel Collection ${VERSION} läuft.`);
  console.log(`OBS-Browserquelle (1920 x 1080): ${base}/overlay`);
  console.log(`OBS-Dock: ${base}/dock`);
  console.log(`Programmfenster: ${base}/app`);
  console.log(`Daten: ${DATA_DIR}`);
  connectServer();
  // Mit Server kurz warten, ob der Chat von dort kommt
  if (config.serverUrl && config.serverChat) reconnectTimer = setTimeout(chatQuelle, 4000); else connectChat();
  if (!process.env.EUMEL_NO_WINDOW) openWindow();
});

// Vom Startprogramm gestartet: mit ihm zusammen beenden
if (process.env.EUMEL_PARENT_PID) {
  const ppid = Number(process.env.EUMEL_PARENT_PID);
  setInterval(() => { try { process.kill(ppid, 0); } catch { console.log('Startprogramm beendet, beende.'); shutdown(); } }, 3000);
}

function shutdown(code = 0) { try { flushDb(); } catch {} process.exit(typeof code === 'number' ? code : 0); }
process.on('SIGINT', () => shutdown());
process.on('SIGTERM', () => shutdown());
process.on('SIGHUP', shutdown);
