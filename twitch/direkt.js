// Verbindet die Overlays direkt mit Twitch, ohne Streamer.bot und ohne Server.
//
// Gilt für heruntergeladene Overlays, die in OBS mit ihrer file:///-Adresse eingetragen sind. Die Overlays
// sprechen das WebSocket-Protokoll von Streamer.bot; dieses Skript ersetzt die Verbindung durch eine eigene
// Gegenstelle im Browser:
//   - Eine einzige offene Seite hält die Verbindung zu Twitch (EventSub) und verteilt die Ereignisse
//     über einen BroadcastChannel an alle anderen. Twitch erlaubt nur drei Verbindungen pro Konto.
//   - Was sonst Actions erledigen (Shoutout, VIP-Begrüßung, Chatnachrichten, Speichern), steht unten.
//   - Eine Seite darf nicht in ihren Ordner schreiben. Einstellungen, Bilder und Sounds liegen deshalb im
//     Browserspeicher von OBS und gehen den mitgelieferten Dateien vor.
//
// Mit ?host=…&port=…, über einen Server oder mit dem Häkchen „Lokale Datei“ reden die Overlays wie bisher
// mit Streamer.bot oder dem Simulat-Streamer.
// Copyright (C) 2026 areadox – GPL-3.0-or-later
(() => {
  'use strict';

  // Client-ID der Twitch-Anwendung „Streamer-Hilfen“ (nicht geheim). Eigene Kopie: hier die eigene eintragen.
  const CLIENT_ID = 'uts0gz1wbtqwoo2dl247412csn1goa';

  const RECHTE = ['user:read:chat', 'user:write:chat', 'moderator:read:followers', 'bits:read',
    'channel:read:redemptions', 'moderator:manage:shoutouts'];

  const p = new URLSearchParams(location.search);
  const BASIS = new URL('..', document.currentScript.src).href;       // Adresse des ganzen Pakets
  const PFAD = location.href.split(/[?#]/)[0].slice(BASIS.length);     // z. B. alert-overlay/follow-alert.html
  if (['host', 'port', 'endpoint', 'sb'].some(k => p.has(k))) return;
  if (location.host === 'absolute') return hinweisLokaleDatei();
  if (location.protocol !== 'file:') return;

  // „Lokale Datei“ in OBS öffnet die Seite unter http://absolute/. Dort gibt es weder Sperren noch den Speicher
  // des Docks. Das geht nur mit Streamer.bot; wer das nie benutzt hat, bekommt gesagt, was zu ändern ist.
  function hinweisLokaleDatei() {
    const k = 'hilfen-streamerbot', Echt = window.WebSocket;
    window.WebSocket = class extends Echt { constructor(...a) { super(...a); this.addEventListener('open', () => localStorage.setItem(k, '1')); } };
    setTimeout(() => {
      if (localStorage.getItem(k)) return;
      const d = document.createElement('div');
      d.style.cssText = 'position:fixed;left:40px;top:40px;max-width:1100px;padding:24px 30px;background:#14161d;color:#fff;border:3px solid #5cd6ff;border-radius:10px;font:26px/1.4 "Segoe UI",sans-serif;z-index:99999';
      d.textContent = p.get('sprache') === 'en' || !/^de/i.test(navigator.language || 'de')
        ? 'In the properties of this source, untick “Local file” and enter as URL the address you get from “Copy address” in the “Streamer-Hilfen” dock.'
        : 'In den Eigenschaften dieser Quelle das Häkchen bei „Lokale Datei“ entfernen und als URL die Adresse eintragen, die du im Dock „Streamer-Hilfen“ bei „Adresse kopieren“ bekommst.';
      document.body.append(d);
      setTimeout(() => d.remove(), 30000);
    }, 5000);
  }

  const EinWebSocket = window.WebSocket;
  const VORSCHAU = p.get('vorschau') === '1' || p.get('test') !== null;
  const klein = s => String(s ?? '').trim().replace(/^@/, '').toLowerCase();
  const warte = ms => new Promise(r => setTimeout(r, ms));
  const lies = (k, std) => { try { return JSON.parse(localStorage.getItem(k)) ?? std; } catch { return std; } };
  const merke = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  /* ===================== Dateien im Browserspeicher ===================== */
  // Gleiche Pfade wie im Repo, z. B. alert-overlay/sounds/follow.mp3
  const TYP = { json: 'application/json', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
    mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg' };
  // Der Cache nimmt nur https-Adressen als Schlüssel. Die hier wird nie abgerufen und hängt nicht vom Ordner ab,
  // deshalb überstehen die Einstellungen auch eine neue Version an einem anderen Platz.
  const LAGER = 'https://streamer-hilfen.invalid/';
  const adresse = pfad => LAGER + pfad.split('/').map(encodeURIComponent).join('/');
  const lager = () => caches.open('hilfen-dateien');
  const vorgaben = window.HILFEN_VORGABEN || {};     // die mitgelieferten JSON-Dateien, siehe vorgaben.js
  const blobs = new Map();                           // Pfad -> blob:-Adresse der gespeicherten Fassung
  async function merkeDatei(pfad) {
    const alt = blobs.get(pfad), r = await (await lager()).match(adresse(pfad));
    if (r) blobs.set(pfad, URL.createObjectURL(await r.blob())); else blobs.delete(pfad);
    if (alt) setTimeout(() => URL.revokeObjectURL(alt), 60000);
  }
  const bereit = lager().then(l => l.keys()).then(alle => Promise.all(alle.map(r => merkeDatei(decodeURIComponent(r.url.slice(LAGER.length))))))
    .catch(e => console.warn('[Hilfen] Speicher:', e));
  const geaendert = async pfad => { await merkeDatei(pfad); sende({ art: 'datei', pfad }); };
  const dateien = {
    async schreiben(pfad, inhalt) {
      const typ = TYP[pfad.split('.').pop().toLowerCase()] || 'application/octet-stream';
      await (await lager()).put(adresse(pfad), new Response(new Blob([inhalt], { type: typ }), { headers: { 'Content-Type': typ } }));
      await geaendert(pfad);
    },
    // gespeicherte Fassung, sonst die mitgelieferte
    async text(pfad) {
      const r = await (await lager()).match(adresse(pfad));
      return r ? r.text() : pfad in vorgaben ? JSON.stringify(vorgaben[pfad], null, 2) : null;
    },
    async json(pfad, std) { try { return JSON.parse(await this.text(pfad)) ?? std; } catch { return std; } },
    async liste(ordner) {
      const vorn = adresse(ordner) + '/';
      return (await (await lager()).keys()).map(r => r.url).filter(u => u.startsWith(vorn)).map(u => decodeURIComponent(u.slice(vorn.length))).sort();
    },
    async loeschen(pfad) { await (await lager()).delete(adresse(pfad)); await geaendert(pfad); },
  };

  // Die Overlays laden ihre Dateien wie gewohnt über relative Adressen. fetch() ist bei file:/// gesperrt und
  // Bilder und Sounds sollen aus dem Speicher kommen, deshalb wird beides hier umgeleitet.
  function pfadVon(url) {
    try { const u = new URL(url, document.baseURI).href.split(/[?#]/)[0]; return u.startsWith(BASIS) ? decodeURIComponent(u.slice(BASIS.length)) : null; } catch { return null; }
  }
  const gespeichert = url => blobs.get(pfadVon(url)) || url;
  const echtesFetch = window.fetch.bind(window);
  window.fetch = async (ziel, opt) => {
    const pfad = pfadVon(ziel instanceof Request ? ziel.url : ziel);
    if (pfad === null) return echtesFetch(ziel, opt);
    const text = await dateien.text(pfad);
    return new Response(text, { status: text === null ? 404 : 200, headers: { 'Content-Type': 'application/json' } });
  };
  for (const Art of [HTMLImageElement, HTMLMediaElement]) {
    const src = Object.getOwnPropertyDescriptor(Art.prototype, 'src');
    Object.defineProperty(Art.prototype, 'src', { ...src, set(url) { src.set.call(this, gespeichert(url)); } });
  }
  const EinAudio = window.Audio;
  window.Audio = function (url) { return url === undefined ? new EinAudio() : new EinAudio(gespeichert(url)); };
  window.Audio.prototype = EinAudio.prototype;
  // per innerHTML eingefügte Bilder und Player (Einstellseiten)
  new MutationObserver(liste => {
    for (const m of liste) for (const n of m.addedNodes) if (n.nodeType === 1)
      for (const e of [n, ...n.querySelectorAll('img[src],audio[src]')])
        if (/^(IMG|AUDIO)$/.test(e.tagName) && blobs.has(pfadVon(e.getAttribute('src')))) e.src = e.getAttribute('src');
  }).observe(document, { childList: true, subtree: true });

  /* ===================== Austausch zwischen den Seiten ===================== */
  const kanal = new BroadcastChannel('hilfen');
  const steckdosen = new Set();      // offene Verbindungen dieser Seite
  const zuhoerer = new Set();        // Aufgaben dieser Seite
  function verteile(m) {
    if (m.art === 'datei') return;
    if (m.art === 'ereignis') {
      for (const s of steckdosen) s.ereignis(m.quelle, m.typ, m.daten);
      for (const z of zuhoerer) Promise.resolve(z(m)).catch(e => console.warn('[Hilfen]', e));
    } else if (m.art === 'neuladen' && (!m.ordner || PFAD.startsWith(m.ordner + '/')) && PFAD.includes('-overlay/') && !/einstellungen\.html$/.test(PFAD)) {
      location.reload();
    }
    for (const f of beobachter) f(m);
  }
  const beobachter = new Set();
  kanal.onmessage = e => { if (e.data.art === 'datei') merkeDatei(e.data.pfad); verteile(e.data); };
  function sende(m) { kanal.postMessage(m); verteile(m); }
  const ereignis = (typ, daten) => sende({ art: 'ereignis', quelle: 'Twitch', typ, daten });
  const rundruf = daten => sende({ art: 'ereignis', quelle: 'General', typ: 'Custom', daten });

  /* ===================== Twitch: Anmeldung und Abfragen ===================== */
  const konto = () => { const k = lies('hilfen-twitch', null); return k && !k.ungueltig ? k : null; };
  async function anfrage(weg, felder) {
    const r = await fetch('https://id.twitch.tv/oauth2/' + weg, { method: 'POST', body: new URLSearchParams(Object.assign({ client_id: CLIENT_ID }, felder)) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.message || 'Twitch antwortet nicht (' + r.status + ')'), { status: r.status });
    return d;
  }
  const alsKonto = d => ({ token: d.access_token, erneuern: d.refresh_token, ablauf: Date.now() + d.expires_in * 1000 });
  // Anmeldung mit Gerätecode: Twitch gibt einen Code aus, der im normalen Browser oder am Handy bestätigt wird.
  // Dafür braucht es weder eine eigene Webseite noch ein Client-Secret.
  let anmeldung = 0;
  async function anmelden(zeigeCode) {
    const nr = ++anmeldung, d = await anfrage('device', { scopes: RECHTE.join(' ') }), ende = Date.now() + d.expires_in * 1000;
    zeigeCode({ code: d.user_code, adresse: d.verification_uri });
    let takt = (d.interval || 5) * 1000;
    while (Date.now() < ende) {
      await warte(takt);
      if (nr !== anmeldung) return null;      // abgebrochen oder neu begonnen
      let t;
      try { t = await anfrage('token', { scopes: RECHTE.join(' '), device_code: d.device_code, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' }); }
      catch (e) {
        if (/slow.?down/i.test(e.message)) takt += 5000;
        else if (e.status === 400 && !/pending/i.test(e.message)) throw new Error('Twitch: ' + e.message);
        continue;                             // noch nicht bestätigt oder Twitch kurz nicht erreichbar
      }
      const v = await pruefe(t.access_token);
      if (!v) throw new Error('Twitch hat die Anmeldung nicht bestätigt, bitte noch einmal versuchen.');
      if (nr !== anmeldung) return null;
      merke('hilfen-twitch', Object.assign(alsKonto(t), { id: v.user_id, login: v.login, seit: Date.now() }));
      sende({ art: 'neuladen' });
      return v.login;
    }
    throw new Error('Der Code ist abgelaufen, bitte noch einmal versuchen.');
  }
  const abbrechen = () => { anmeldung++; };
  // Das Token gilt rund vier Stunden. Der Schlüssel zum Erneuern gilt nur einmal, deshalb darf das immer nur eine Seite tun.
  const erneuere = altesToken => navigator.locks.request('hilfen-erneuern', async () => {
    let k = konto();
    if (!k || k.token !== altesToken) return !!k;      // hat schon jemand erledigt
    try { merke('hilfen-twitch', Object.assign({}, k, alsKonto(await anfrage('token', { grant_type: 'refresh_token', refresh_token: k.erneuern })))); return true; }
    catch (e) {
      if (![400, 401, 403].includes(e.status)) throw e;
      await warte(1500);                                // localStorage anderer Seiten kommt leicht verzögert an
      k = konto();
      if (k && k.token !== altesToken) return true;
      abgelaufen(e.message);
      return false;
    }
  });
  async function pruefe(token) {
    const r = await fetch('https://id.twitch.tv/oauth2/validate', { headers: { Authorization: 'OAuth ' + token } });
    if (r.status === 401) return null;
    if (!r.ok) throw new Error('Twitch antwortet nicht (' + r.status + ')');
    return r.json();
  }
  function abmelden() {
    const k = lies('hilfen-twitch', null);
    if (k) fetch('https://id.twitch.tv/oauth2/revoke', { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ client_id: CLIENT_ID, token: k.token }) }).catch(() => {});
    abbrechen();
    localStorage.removeItem('hilfen-twitch');
    zustand('Nicht angemeldet', false);
    sende({ art: 'neuladen' });
  }
  function abgelaufen(grund) {
    const k = lies('hilfen-twitch', null);
    if (k) merke('hilfen-twitch', Object.assign(k, { ungueltig: true }));
    zustand('Die Anmeldung bei Twitch ist abgelaufen, bitte neu anmelden' + (grund ? ` (Twitch: ${grund})` : ''), false);
  }
  async function helix(methode, weg, parameter, koerper, nochmal) {
    const k = konto();
    if (!k) throw new Error('nicht bei Twitch angemeldet');
    const r = await fetch('https://api.twitch.tv/helix/' + weg + (parameter ? '?' + new URLSearchParams(parameter) : ''), {
      method: methode, headers: Object.assign({ 'Client-Id': CLIENT_ID, Authorization: 'Bearer ' + k.token }, koerper ? { 'Content-Type': 'application/json' } : {}),
      body: koerper ? JSON.stringify(koerper) : undefined });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401 && !nochmal && await erneuere(k.token)) return helix(methode, weg, parameter, koerper, true);
    if (!r.ok) throw Object.assign(new Error(d.message || 'Twitch-Fehler ' + r.status), { status: r.status });
    return d;
  }
  async function chat(text) {
    const k = konto();
    text = String(text || '').trim();
    if (!k || !text) return;
    try {
      const d = await helix('POST', 'chat/messages', null, { broadcaster_id: k.id, sender_id: k.id, message: text.slice(0, 480) });
      const x = d.data && d.data[0];
      if (x && !x.is_sent) console.warn('[Hilfen] Chatnachricht abgelehnt:', x.drop_reason && x.drop_reason.message);
    } catch (e) { console.warn('[Hilfen] Chatnachricht:', e.message); }
  }
  async function profil(login, mitSpiel) {
    if (!/^[a-z0-9_]{1,25}$/.test(login)) return null;
    const u = ((await helix('GET', 'users', { login })).data || [])[0];
    if (!u) return null;
    const spiel = mitSpiel ? ((await helix('GET', 'channels', { broadcaster_id: u.id })).data || [])[0] : null;
    return { id: u.id, login: u.login, name: u.display_name, avatar: u.profile_image_url || '', spiel: spiel ? spiel.game_name || '' : '' };
  }

  function zustand(text, ok, hinweise) {
    merke('hilfen-zustand', { text, ok, hinweise: hinweise || [], zeit: Date.now() });
    sende({ art: 'zustand' });
  }

  /* ===================== Stream-Sitzung: wer war schon da, Abspann ===================== */
  let sitzung = null, sitzungTimer = 0;
  const neueSitzung = id => { sitzung = { id, gesehen: {}, events: {}, users: {}, zuletzt: Date.now() }; sitzungMerken(); };
  function sitzungSpeichern() {
    clearTimeout(sitzungTimer); sitzungTimer = 0;
    if (sitzung) merke('hilfen-sitzung', sitzung);
  }
  function sitzungMerken() { sitzung.zuletzt = Date.now(); if (!sitzungTimer) sitzungTimer = setTimeout(sitzungSpeichern, 1000); }
  window.addEventListener('pagehide', () => { if (sitzungTimer) sitzungSpeichern(); });
  async function sitzungLaden() {
    sitzung = lies('hilfen-sitzung', null);
    let stream = null;
    try { stream = ((await helix('GET', 'streams', { user_id: konto().id })).data || [])[0]; } catch (e) { console.warn('[Hilfen] Stream-Status:', e.message); if (sitzung) return; }
    if (stream) { if (!sitzung || sitzung.id !== stream.id) neueSitzung(stream.id); }
    else if (!sitzung || Date.now() - sitzung.zuletzt > 12 * 3600e3) neueSitzung('ohne-stream');
  }
  function dazu(gruppe, liste, name, anzahl) {
    if (!name) return;
    const l = sitzung[gruppe][liste] = sitzung[gruppe][liste] || [];
    const da = l.find(e => klein(e.name) === klein(name));
    if (!da) l.push(anzahl ? { name, amount: anzahl } : { name });
    else if (anzahl) da.amount = liste === 'resub' ? anzahl : (da.amount || 0) + anzahl;
    sitzungMerken();
  }

  /* ===================== Twitch-Ereignisse übersetzen ===================== */
  const wer = (e, vorn = '') => ({ id: e[vorn + 'user_id'], login: e[vorn + 'user_login'], name: e[vorn + 'user_name'] });
  function chatNachricht(e) {
    const hat = a => (e.badges || []).some(b => b.set_id === a);
    const kanal = e.chatter_user_id === e.broadcaster_user_id;
    const role = kanal ? 4 : hat('moderator') || hat('lead_moderator') ? 3 : hat('vip') ? 2 : 1;
    const m = { msgId: e.message_id, userId: e.chatter_user_id, username: e.chatter_user_login, displayName: e.chatter_user_name, message: e.message.text,
      role, isVip: hat('vip'), subscriber: hat('subscriber') || hat('founder'), color: e.color, badges: e.badges, bits: e.cheer ? e.cheer.bits : 0, fragments: e.message.fragments };
    const daten = { message: m, user: wer(e, 'chatter_'), text: m.message };
    ereignis('ChatMessage', daten);
    if (!sitzung.gesehen[m.username]) { sitzung.gesehen[m.username] = 1; sitzungMerken(); ereignis('FirstWord', daten); }
    if (kanal) return;
    dazu('users', 'chatters', m.displayName);
    if (role === 3) dazu('users', 'moderators', m.displayName);
    if (m.isVip) dazu('users', 'vips', m.displayName);
    if (m.subscriber) dazu('users', 'subscribers', m.displayName);
  }
  function chatMeldung(e) {
    const anonym = !!e.chatter_is_anonymous, u = wer(e, 'chatter_'), name = anonym ? 'Anonym' : u.name;
    const abo = d => ({ user: u, is_anonymous: anonym, sub_tier: d.sub_tier, is_prime: !!d.is_prime });
    switch (e.notice_type) {
      case 'sub': dazu('events', 'sub', name); return ereignis('Sub', abo(e.sub));
      case 'resub': dazu('events', 'resub', name, e.resub.cumulative_months);
        return ereignis('ReSub', Object.assign(abo(e.resub), { cumulative_months: e.resub.cumulative_months }));
      case 'sub_gift': {
        const d = e.sub_gift, bombe = !!d.community_gift_id;
        if (!bombe) dazu('events', 'giftsub', name, 1);
        return ereignis('GiftSub', Object.assign(abo(d), { fromSubBomb: bombe, recipient: { id: d.recipient_user_id, login: d.recipient_user_login, name: d.recipient_user_name } }));
      }
      case 'community_sub_gift': dazu('events', 'giftbomb', name, e.community_sub_gift.total);
        return ereignis('GiftBomb', Object.assign(abo(e.community_sub_gift), { gifts: e.community_sub_gift.total }));
      case 'raid': {
        const d = e.raid;
        dazu('events', 'raided', d.user_name, d.viewer_count);
        return ereignis('Raid', { from_broadcaster_user_name: d.user_name, from_broadcaster_user_login: d.user_login, viewers: d.viewer_count });
      }
    }
  }
  function vonTwitch(typ, e) {
    switch (typ) {
      case 'channel.chat.message': return chatNachricht(e);
      case 'channel.chat.notification': return chatMeldung(e);
      case 'channel.chat.message_delete': return ereignis('ChatMessageDeleted', { messageId: e.message_id });
      case 'channel.chat.clear_user_messages': return ereignis('ChatUserCleared', { userId: e.target_user_id });
      case 'channel.chat.clear': return ereignis('ChatCleared', {});
      case 'channel.follow': dazu('events', 'follow', e.user_name); return ereignis('Follow', { user: wer(e) });
      case 'channel.cheer': dazu('events', 'cheer', e.is_anonymous ? 'Anonym' : e.user_name, e.bits);
        return ereignis('Cheer', { user: wer(e), is_anonymous: !!e.is_anonymous, bits: e.bits, text: e.message });
      case 'channel.channel_points_custom_reward_redemption.add':
        return ereignis('RewardRedemption', { user: wer(e), rewardId: e.reward.id, rewardName: e.reward.title, eingabe: e.user_input || '' });
      case 'stream.online': if (sitzung.id !== e.id) neueSitzung(e.id); return;
    }
  }

  /* ===================== Verbindung zu Twitch (nur eine Seite gleichzeitig) ===================== */
  const ABOS = [['channel.chat.message', '1', 'Chat'], ['channel.chat.notification', '1', 'Subs und Raids'], ['channel.chat.message_delete', '1', 'gelöschte Nachrichten'],
    ['channel.chat.clear_user_messages', '1', 'gelöschte Nachrichten'], ['channel.chat.clear', '1', 'geleerter Chat'], ['channel.follow', '2', 'Follows'],
    ['channel.cheer', '1', 'Bits'], ['channel.channel_points_custom_reward_redemption.add', '1', 'Kanalpunkte'], ['stream.online', '1', 'Streamstart']];
  async function abonnieren(id, k) {
    const erg = await Promise.allSettled(ABOS.map(([type, version]) => {
      const condition = { broadcaster_user_id: k.id };
      if (type.startsWith('channel.chat.')) condition.user_id = k.id;
      if (type === 'channel.follow') condition.moderator_user_id = k.id;
      return helix('POST', 'eventsub/subscriptions', null, { type, version, condition, transport: { method: 'websocket', session_id: id } });
    }));
    const fehlt = new Map();
    erg.forEach((r, i) => { if (r.status === 'rejected') fehlt.set(ABOS[i][2], r.reason.message); });
    if (erg[0].status === 'rejected') throw erg[0].reason;
    zustand('Verbunden mit Twitch als ' + k.login, true, [...fehlt].map(([was, warum]) => `${was}: ${warum}`));
  }
  // Läuft, bis die Verbindung endet oder sich das Konto ändert
  function verbindung(k) {
    return new Promise((fertig, fehler) => {
      const bekannt = new Set();
      let ws = null, frist = 30000, zuletzt = Date.now(), zu = false, letztePruefung = Date.now(), letztesErneuern = 0;
      const ende = f => { if (zu) return; zu = true; clearInterval(uhr); try { ws.close(); } catch {} f ? fehler(f) : fertig(); };
      const uhr = setInterval(() => {
        const jetzt = konto();
        if (!jetzt || jetzt.seit !== k.seit) return ende();
        if (Date.now() - zuletzt > frist) return ende(new Error('Twitch meldet sich nicht mehr'));
        if (Date.now() - letztePruefung > 3600e3) {   // Twitch verlangt eine Prüfung pro Stunde
          letztePruefung = Date.now();
          pruefe(jetzt.token).then(v => { if (!v) return erneuere(jetzt.token); }).catch(() => {});
        }
        if (jetzt.ablauf - Date.now() < 600e3 && Date.now() - letztesErneuern > 60000) {
          letztesErneuern = Date.now();
          erneuere(jetzt.token).catch(() => {});
        }
      }, 3000);
      const oeffnen = (url, umzug) => {
        const alt = ws, neu = ws = new EinWebSocket(url);
        neu.onmessage = ev => {
          zuletzt = Date.now();
          let m; try { m = JSON.parse(ev.data); } catch { return; }
          const art = m.metadata && m.metadata.message_type;
          if (art === 'session_welcome') {
            frist = (m.payload.session.keepalive_timeout_seconds || 10) * 1000 + 15000;
            if (umzug) { try { alt.close(); } catch {} } else abonnieren(m.payload.session.id, k).catch(ende);
          } else if (art === 'session_reconnect') oeffnen(m.payload.session.reconnect_url, true);
          else if (art === 'revocation') { if (m.payload.subscription.status === 'authorization_revoked') abgelaufen('Zugriff entzogen'); }
          else if (art === 'notification') {
            if (bekannt.has(m.metadata.message_id)) return;
            bekannt.add(m.metadata.message_id);
            if (bekannt.size > 500) bekannt.delete(bekannt.values().next().value);
            try { vonTwitch(m.metadata.subscription_type, m.payload.event); } catch (e) { console.warn('[Hilfen] Ereignis:', e); }
          }
        };
        neu.onclose = () => { if (ws === neu) ende(new Error('Verbindung zu Twitch getrennt')); };
      };
      oeffnen('wss://eventsub.wss.twitch.tv/ws?keepalive_timeout_seconds=30');
    });
  }
  async function leiten() {
    let pause = 2000;
    for (;;) {
      const k = konto();
      if (!k) { await warte(2000); continue; }
      const start = Date.now();
      try {
        if (!await pruefe(k.token)) { await erneuere(k.token); await warte(2000); continue; }
        await sitzungLaden();
        await verbindung(k);
        pause = 2000;
      } catch (e) {
        if (konto()) zustand('Keine Verbindung zu Twitch: ' + e.message + '. Neuer Versuch folgt.', false);
        pause = Date.now() - start > 60000 ? 2000 : Math.min(pause * 2, 60000);
        await warte(pause);
      }
    }
  }

  /* ===================== Aufgaben, die sonst Actions erledigen ===================== */
  const fuelle = (text, werte) => String(text || '').replace(/\{(\w+)\}/g, (g, k) => k in werte ? werte[k] : g);
  const bekannte = async () => { const b = await dateien.json('shoutout-overlay/bekannte.json', {}); return new Map(Object.entries(b).map(([k, v]) => [klein(k), String(v || '')])); };

  async function shoutout(login, perBefehl) {
    login = klein(login);
    const i = login ? await profil(login, true) : null;
    if (!i) { if (perBefehl) chat(login ? `Streamer „${login}“ wurde nicht gefunden.` : 'Benutzung: !so @streamername'); return; }
    rundruf({ typ: 'areadox-so', login: i.login, name: i.name, avatar: i.avatar, spiel: i.spiel, notiz: (await bekannte()).get(login) || '' });
  }

  const ALERT = { Follow: 'follow', Sub: 'sub', ReSub: 'resub', GiftSub: 'giftsub', GiftBomb: 'giftbomb', Cheer: 'cheer', Raid: 'raid' };
  const abkuehlung = {};
  async function alerts(m) {
    const d = m.daten, alle = (await dateien.json('alert-overlay/alerts.json', {})).alerts || {};
    const art = ALERT[m.typ];
    if (art) {   // Dankesnachricht im Chat
      const a = alle[art] || {};
      if (!a.chat || a.aktiv === false || d.fromSubBomb) return;
      const stufe = d.is_prime ? 'Prime' : d.sub_tier ? 'Tier ' + String(d.sub_tier)[0] : '';
      return chat(fuelle(a.chat, { name: d.is_anonymous ? 'Anonym' : m.typ === 'Raid' ? d.from_broadcaster_user_name : d.user.name,
        anzahl: d.cumulative_months ?? d.gifts ?? d.bits ?? d.viewers ?? '?', empfaenger: d.recipient ? d.recipient.name : '', stufe }));
    }
    let nachricht, passt;
    const ohne = s => klein(s).replace(/^!/, '');
    if (m.typ === 'ChatMessage') {
      const [befehl, ...rest] = d.text.trim().split(/\s+/);
      if (!befehl.startsWith('!')) return;
      nachricht = rest.join(' ');
      passt = a => a.art === 'befehl' && ohne(a.wert) && ohne(a.wert) === ohne(befehl);
    } else if (m.typ === 'RewardRedemption') {
      nachricht = d.eingabe;
      passt = a => a.art === 'belohnung' && klein(a.wert) && [klein(d.rewardName), klein(d.rewardId)].includes(klein(a.wert));
    } else if (m.typ === 'FirstWord' && d.message.role !== 4) { nachricht = d.text; passt = a => a.art === 'erste_alle'; }
    else return;
    let bild;
    for (const [key, a] of Object.entries(alle)) {
      if (!key.startsWith('eigen_') || !a || a.aktiv === false || !passt(a.ausloeser || {})) continue;
      if (Date.now() - (abkuehlung[key] || 0) < (Number(a.abklingzeit) || 0) * 1000) continue;
      abkuehlung[key] = Date.now();
      const mitBild = a.avatar || (a.stil === 'baukasten' && ((a.baukasten || {}).ebenen || []).some(e => e && e.quelle === 'avatar'));
      if (mitBild && bild === undefined) bild = await profil(d.user.login).then(x => x && x.avatar, () => '');
      rundruf(Object.assign({ areadox: 'alert', type: key, user: d.user.name, nachricht: nachricht.slice(0, 200) }, mitBild && bild ? { bild } : {}));
      if (a.chat) chat(fuelle(a.chat, { name: d.user.name, nachricht }));
    }
  }

  const AUFGABEN = {
    'alert-overlay/follow-alert.html': alerts,
    async 'shoutout-overlay/shoutout.html'(m) {
      if (m.typ === 'ChatMessage' && m.daten.message.role >= 3) {
        const [befehl, name] = m.daten.text.trim().split(/\s+/);
        if (['!so', '!shoutout'].includes(befehl.toLowerCase())) await shoutout(name, true);
      } else if (m.typ === 'Raid') await shoutout(m.daten.from_broadcaster_user_login);
      else if (m.typ === 'FirstWord' && (await bekannte()).has(m.daten.user.login)) await shoutout(m.daten.user.login);
    },
    async 'vip-overlay/vip.html'(m) {
      if (m.typ !== 'FirstWord') return;
      const e = await dateien.json('vip-overlay/einstellungen.json', {}), n = m.daten.message, login = n.username;
      const extra = (Array.isArray(e.zusaetzlich) ? e.zusaetzlich : String(e.zusaetzlich || '').split(/[\s,;]+/)).map(klein);
      const zaehlt = extra.includes(login) || n.isVip || (/^vip_mod/.test(e.wer) && n.role === 3) || (e.wer === 'vip_mod_abo' && n.subscriber);
      if (n.role === 4 || !zaehlt || (await bekannte()).has(login)) return;
      const i = await profil(login).catch(() => null);
      rundruf({ areadox: 'vip', login, name: n.displayName, avatar: i ? i.avatar : '', nachricht: n.message.slice(0, 200) });
      if (e.chat) chat(fuelle(e.chat, { name: n.displayName }));
    },
  };

  // Aufrufe der Overlays und Einstellseiten (bei Streamer.bot: Actions)
  const vonBase64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const nurName = (name, muster) => { if (!muster.test(name || '') || name.includes('..')) throw new Error('Dateiname nicht erlaubt: ' + name); return name; };
  const jsonText = t => { t = String(t || '').trim(); JSON.parse(t); return t + '\n'; };
  async function alertsSpeichern(a) {
    const sounds = () => dateien.liste('alert-overlay/sounds');
    const ordner = () => 'alert-overlay/alerts/' + nurName(a.alertTyp, /^(follow|sub|resub|giftsub|giftbomb|cheer|raid|spende|eigen_[a-z0-9_-]{1,40})$/);
    const bild = () => ordner() + '/' + nurName(a.alertDatei, /^(bild\.png|rahmen\.png|ebene-[a-z0-9]{1,12}\.(png|gif|webp|jpe?g))$/);
    const bilder = async () => (await dateien.liste(ordner())).filter(n => /^(bild|rahmen)\.png$/.test(n));
    switch (a.alertModus) {
      case 'lesen': return { json: await dateien.text('alert-overlay/alerts.json'), sounds: await sounds() };
      case 'sounds': return { sounds: await sounds() };
      case 'speichern': await dateien.schreiben('alert-overlay/alerts.json', jsonText(a.alertJson)); return {};
      case 'sound': {
        const datei = nurName(a.alertDatei, /^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,95}\.(mp3|wav|ogg)$/iu);
        await dateien.schreiben('alert-overlay/sounds/' + datei, vonBase64(a.alertDaten));
        return { datei, sounds: await sounds() };
      }
      case 'dateien': return { dateien: await bilder() };
      case 'datei': await dateien.schreiben(bild(), vonBase64(a.alertDaten)); return { dateien: await bilder() };
      case 'loeschen': await dateien.loeschen(bild()); return { dateien: await bilder() };
      case 'test': {
        const t = { areadox: 'alert', test: true, type: a.alertTyp, user: a.alertName || 'TestUser' }, anzahl = parseInt(a.alertAnzahl, 10);
        if (a.alertNachricht) t.nachricht = a.alertNachricht;
        if (!isNaN(anzahl)) t.amount = anzahl;
        if (a.alertEmpfaenger) t.recipient = a.alertEmpfaenger;
        if (a.alertStufe) t.tier = a.alertStufe;
        rundruf(t); return {};
      }
    }
    throw new Error('Unbekannter Modus: ' + a.alertModus);
  }
  async function werbungSpeichern(a) {
    const ordner = id => 'werbe-overlay/werbung/' + nurName(id, /^[a-z0-9_-]+$/);
    const datei = () => ordner(a.werbungId) + '/' + nurName(a.werbungDatei, /^(bild\.png|rahmen\.png|sound\.mp3)$/);
    switch (a.werbungModus) {
      case 'lesen': {
        const alle = {};
        for (const weg of await dateien.liste('werbe-overlay/werbung')) { const [id, n] = weg.split('/'); if (n) (alle[id] = alle[id] || []).push(n); }
        return { json: await dateien.text('werbe-overlay/werbung.json'), dateien: alle };
      }
      case 'speichern': await dateien.schreiben('werbe-overlay/werbung.json', jsonText(a.werbungJson)); return {};
      case 'dateien': return { dateien: await dateien.liste(ordner(a.werbungId)) };
      case 'datei': await dateien.schreiben(datei(), vonBase64(a.werbungDaten)); return { dateien: await dateien.liste(ordner(a.werbungId)) };
      case 'loeschen': await dateien.loeschen(datei()); return { dateien: await dateien.liste(ordner(a.werbungId)) };
      case 'test': rundruf({ areadox: 'werbung', id: nurName(a.werbungId, /^[a-z0-9_-]+$/), test: true }); return {};
      case 'umbenennen': {
        const alt = ordner(a.werbungId), neu = ordner(a.werbungNeu), c = await lager();
        if ((await dateien.liste(neu)).length) throw new Error('Es gibt schon einen Ordner mit dieser ID');
        for (const n of await dateien.liste(alt)) { await dateien.schreiben(neu + '/' + n, await (await c.match(adresse(alt + '/' + n))).blob()); await dateien.loeschen(alt + '/' + n); }
        return {};
      }
    }
    throw new Error('Unbekannter Modus: ' + a.werbungModus);
  }
  async function aufruf(a, antworten) {
    if (a.soModus) {   // Shoutout-Karte ist zu sehen; bei zwei Browserquellen nur einmal melden
      // Eine Sperre statt localStorage: beide Quellen melden im selben Moment, und nur eine Sperre gilt sofort für alle Seiten.
      const zuerst = await new Promise(frei => navigator.locks.request('hilfen-so:' + klein(a.soLogin), { ifAvailable: true }, sperre => {
        frei(!!sperre);
        return sperre && new Promise(r => setTimeout(r, 15000));
      }));
      if (!zuerst) return;
      chat(`Schaut unbedingt bei ${a.soName || a.soLogin} vorbei: https://twitch.tv/${a.soLogin}` + (a.soSpiel ? ' – zuletzt gespielt: ' + a.soSpiel : ''));
      try {
        const ich = konto(), i = await profil(klein(a.soLogin));
        if (i) await helix('POST', 'chat/shoutouts', { from_broadcaster_id: ich.id, to_broadcaster_id: i.id, moderator_id: ich.id });
      } catch (e) { console.warn('[Hilfen] Twitch-Shoutout:', e.message); }   // geht z. B. nur während des Streams
      return;
    }
    if (a.werbungModus === 'chat') return chat(a.werbungText);
    const [name, frage, tun] = a.alertModus ? ['alerts-antwort', a.alertAnfrage, alertsSpeichern] : ['werbung-antwort', a.werbungAnfrage, werbungSpeichern];
    let d;
    try { d = Object.assign({ ok: true }, await tun(a)); } catch (e) { d = { ok: false, fehler: e.message }; }
    antworten('General', 'Custom', Object.assign(d, { areadox: name, anfrage: frage }));
  }

  const DEMO = { events: { follow: ['NightCityRunner', 'Panam_Fan'], sub: ['Chromefox'], resub: [{ name: 'V_the_Merc', amount: 14 }], giftbomb: [{ name: 'Arasaka_Exec', amount: 10 }],
    cheer: [{ name: 'WortgewandtPro', amount: 500 }], raided: [{ name: 'NetwatchAgent', amount: 42 }] },
    users: { chatters: ['NightCityRunner', 'Chromefox', 'Jackie_W', 'Judy_Alvarez'], moderators: ['Jackie_W'], vips: ['Judy_Alvarez'] } };

  /* ===================== Gegenstelle für die Overlays ===================== */
  class Steckdose {
    constructor(url) {
      this.url = String(url); this.readyState = 0; this.abos = {};
      this.onopen = this.onmessage = this.onclose = this.onerror = null;
      steckdosen.add(this);
      bereit.then(() => {
        if (this.readyState !== 0) return;
        this.readyState = 1;
        if (this.onopen) this.onopen({});
        this.antwort({ request: 'Hello', info: { name: 'Twitch direkt' } });
      });
    }
    antwort(d) { if (this.readyState === 1 && this.onmessage) this.onmessage({ data: JSON.stringify(d) }); }
    ereignis(quelle, typ, daten) {
      if ((this.abos[quelle] || []).includes(typ)) this.antwort({ timeStamp: new Date().toISOString(), event: { source: quelle, type: typ }, data: daten });
    }
    send(text) {
      const d = JSON.parse(text), k = konto(), extra = {};
      if (d.request === 'Subscribe') Object.assign(this.abos, d.events);
      if (d.request === 'GetBroadcaster') extra.platforms = k ? { twitch: { id: k.id, login: k.login } } : {};
      if (d.request === 'TestCredits') extra.credits = DEMO;
      if (d.request === 'GetCredits') { const s = lies('hilfen-sitzung', {}); extra.credits = { events: s.events || {}, users: s.users || {} }; }
      setTimeout(() => {
        this.antwort(Object.assign({ id: d.id, status: 'ok' }, extra));
        if (d.request === 'DoAction') aufruf(d.args || {}, (q, t, daten) => this.ereignis(q, t, daten));
      });
    }
    close() {
      if (this.readyState === 3) return;
      this.readyState = 3; steckdosen.delete(this);
      setTimeout(() => this.onclose && this.onclose({}));
    }
  }
  Object.assign(Steckdose, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });
  window.WebSocket = Steckdose;

  // Einstellseiten: Weg zurück zur Übersicht (ein Dock hat keinen Zurück-Knopf)
  if (/einstellungen\.html$/.test(PFAD)) document.addEventListener('DOMContentLoaded', () => {
    const a = Object.assign(document.createElement('a'), { href: BASIS + 'index.html', textContent: '← Streamer-Hilfen' });
    a.style.cssText = 'display:block;padding:8px 14px;font:14px "Segoe UI",sans-serif;color:#5cd6ff';
    document.body.prepend(a);
  });

  if (!VORSCHAU) {
    // Wer die Sperre bekommt, macht die Arbeit; schließt die Seite, rückt die nächste nach.
    navigator.locks.request('hilfen-leitung', leiten);
    const aufgabe = AUFGABEN[PFAD];
    if (aufgabe) navigator.locks.request('hilfen-aufgabe:' + PFAD, () => { zuhoerer.add(m => m.quelle === 'Twitch' ? aufgabe(m) : null); return new Promise(() => {}); });
  }

  window.HILFEN = { CLIENT_ID, BASIS, konto, dateien, anmelden, abbrechen, abmelden, rundruf, sende, beobachter, klein,
    kontoRoh: () => lies('hilfen-twitch', null), zustand: () => lies('hilfen-zustand', null), testChat: d => ereignis('ChatMessage', d) };
})();
