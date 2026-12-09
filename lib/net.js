'use strict';

// Netzwerkfunktionen: Server-Statistik (Dedicated Server).

const http = require('http');
const https = require('https');
const net = require('net');
const { compareVersions } = require('./modinfo');

function httpGet(urlStr, { timeout = 7000, maxBytes = 1.5 * 1024 * 1024, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    let u;
    try {
      u = new URL(urlStr);
    } catch {
      return reject(new Error('Ungültige Adresse'));
    }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return reject(new Error('Nur http/https erlaubt'));
    const lib = u.protocol === 'https:' ? https : http;
    const started = Date.now();
    const req = lib.get(
      u,
      { timeout, headers: { 'User-Agent': 'LS25-Launcher/1.0 (+https://github.com/AgrarJulian/LS-Launcher)', ...headers } },
      (res) => {
        const chunks = [];
        let size = 0;
        res.on('data', (c) => {
          size += c.length;
          if (size > maxBytes) {
            req.destroy(new Error('Antwort zu groß'));
            return;
          }
          chunks.push(c);
        });
        res.on('end', () =>
          resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8'), ms: Date.now() - started, headers: res.headers })
        );
        res.on('error', reject);
      }
    );
    req.on('timeout', () => req.destroy(new Error('Zeitüberschreitung')));
    req.on('error', reject);
  });
}

function tcpPing(host, port, timeout = 5000) {
  return new Promise((resolve) => {
    const started = Date.now();
    const sock = new net.Socket();
    let done = false;
    const finish = (r) => {
      if (done) return;
      done = true;
      sock.destroy();
      resolve(r);
    };
    sock.setTimeout(timeout);
    sock.once('connect', () => finish({ online: true, ms: Date.now() - started, detail: 'Port offen' }));
    sock.once('timeout', () => finish({ online: false, ms: null, detail: 'Zeitüberschreitung' }));
    sock.once('error', (err) => finish({ online: false, ms: null, detail: err.code || 'Fehler' }));
    sock.connect(port, host);
  });
}

// ---------------------------------------------------------------------------
// Dedicated-Server-Statistik: /feed/dedicated-server-stats.xml?code=XXXX
// ---------------------------------------------------------------------------

function attrs(str) {
  const out = {};
  const re = /([\w:-]+)\s*=\s*"([^"]*)"/g;
  let m;
  while ((m = re.exec(str))) out[m[1]] = m[2].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  return out;
}

function parseServerStats(xml) {
  const s = /<Server\b([^>]*)>/i.exec(xml);
  if (!s) throw new Error('Keine Server-Statistik in der Antwort (Code/Adresse prüfen)');
  const a = attrs(s[1]);
  const slots = /<Slots\b([^>]*)>/i.exec(xml);
  const sa = slots ? attrs(slots[1]) : {};
  const players = [];
  const re = /<Player\b([^>]*)>([\s\S]*?)<\/Player>/gi;
  let m;
  while ((m = re.exec(xml))) {
    const pa = attrs(m[1]);
    if (String(pa.isUsed).toLowerCase() === 'true') {
      players.push(m[2].replace(/<[^>]+>/g, '').trim() || '(Unbekannt)');
    }
  }
  const mods = (xml.match(/<Mod\b/gi) || []).length;
  return {
    serverName: a.name || '',
    map: a.mapName || '',
    game: a.game || '',
    version: a.version || '',
    capacity: parseInt(sa.capacity, 10) || 0,
    numUsed: parseInt(sa.numUsed, 10) || players.length,
    players,
    mods
  };
}

// Reuse validators and parsed feed data between polls. The cache is process-local.
const serverStatsCache = new Map();
const serverStatsInFlight = new Map();

async function checkServerRequest(s) {
  const base = { name: s.name || s.host || s.statsUrl, target: s.statsUrl ? hostOf(s.statsUrl) : `${s.host}:${s.port}` };
  if (s.statsUrl) {
    try {
      const cached = serverStatsCache.get(s.statsUrl);
      const headers = {};
      if (cached?.etag) headers['If-None-Match'] = cached.etag;
      if (cached?.lastModified) headers['If-Modified-Since'] = cached.lastModified;
      const r = await httpGet(s.statsUrl, { timeout: 7000, headers });
      if (r.status === 304) {
        if (!cached) return { ...base, online: false, ms: r.ms, detail: 'HTTP 304 ohne gespeicherte Statistik' };
        return { ...base, online: true, ms: r.ms, detail: 'Statistik unverändert (HTTP 304)', stats: cached.stats };
      }
      if (r.status >= 400) return { ...base, online: false, ms: r.ms, detail: 'HTTP ' + r.status };
      const st = parseServerStats(r.body);
      serverStatsCache.set(s.statsUrl, {
        etag: r.headers.etag || cached?.etag || '',
        lastModified: r.headers['last-modified'] || cached?.lastModified || '',
        stats: st
      });
      return { ...base, online: true, ms: r.ms, detail: 'Statistik abgerufen', stats: st };
    } catch (err) {
      // Webinterface nicht erreichbar – ggf. läuft nur der Spielport
      const host = s.host || safeHost(s.statsUrl);
      if (host && s.port) {
        const t = await tcpPing(host, s.port);
        if (t.online) return { ...base, online: true, ms: t.ms, detail: 'Spielport offen, Statistik nicht abrufbar (' + err.message + ')' };
      }
      return { ...base, online: false, ms: null, detail: err.message };
    }
  }
  const t = await tcpPing(s.host, s.port);
  return { ...base, ...t };
}

function checkServer(s) {
  // Coalesce overlapping requests to the same feed URL.
  if (!s.statsUrl) return checkServerRequest(s);
  const key = s.statsUrl;
  const running = serverStatsInFlight.get(key);
  if (running) return running;
  const request = checkServerRequest(s).finally(() => {
    if (serverStatsInFlight.get(key) === request) serverStatsInFlight.delete(key);
  });
  serverStatsInFlight.set(key, request);
  return request;
}

function safeHost(u) {
  try {
    return new URL(u).hostname;
  } catch {
    return '';
  }
}
function hostOf(u) {
  try {
    const x = new URL(u);
    return x.host;
  } catch {
    return u;
  }
}

module.exports = { httpGet, tcpPing, checkServer, parseServerStats };
