'use strict';
// Kleiner Server ohne Abhängigkeiten: liefert die Seite aus und reicht die APG-Daten durch
// (der Browser darf die APG-API wegen CORS eventuell nicht direkt abfragen).
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const PEAK_URL = process.env.APG_API_URL || 'https://awareness.cloud.apg.at/api/v1/PeakHourStatus';
const INFO_URL = 'https://app.23degrees.io/api/v2/content';
// Öffentlicher Schlüssel, den APG in der API-Doku für alle Nutzer angibt:
// https://cdn.23degrees.eu/docs/apg/powermonitor-swagger.json
const INFO_KEY = process.env.APG_INFO_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NDUwZGMwMjEzNjhkM2YwZDkzZWMxMGQiLCJlbWFpbCI6ImFwZy1hcGlAMjNkZWdyZWVzLmlvIiwic2x1ZyI6ImFwZy1hcGktdXNlciIsInJvbGVzIjpbXSwiaWF0IjoxNjgzMDIwODAyfQ.SuwZlsWe_GopDUhTg3RTaRhOGA0roqeD5UyoTbMyHsQ';
const CACHE_MS = 60_000;
const PAGE = path.join(__dirname, 'public', 'index.html');

const info = slug => ({ url: `${INFO_URL}/${slug}/data`, headers: { authorization: `Bearer ${INFO_KEY}` } });
const SOURCES = {
  'peak-hours': { url: PEAK_URL },
  'erneuerbare': info('onFQVwdMNSZ62rCN-line-erzeugung-erneuerbarer-energien'),
  'lastfluesse': info('n3vfefqpLyjsQ5s2-line-lastfluesse'),
  'eigenerzeugung': info('dpcgsZKysiXZmwtf-bar-vertical-eigenerzeugung-von-energie-in'),
  'verbrauch': info('K7tley8BjdU1ng8j-bar-vertical-woechentlicher-energieverbrauch'),
  'verfuegbare': info('btohciVvwEG8jAGr-donut-verfuegbare'),
  'gaskraftwerke': info('N8hJwwM6SllaR3bZ-donut-gaskraftwerke-erzeugungsgrad'),
  'import': info('VUGApLOeJOMFkc13-bar-vertical-import-europaeischer-reglerwerte'),
};

const cache = new Map();
const pending = new Map();

function load(name) {
  const hit = cache.get(name);
  if (hit && Date.now() - hit.time < CACHE_MS) return hit.body;
  if (!pending.has(name)) {
    const { url, headers } = SOURCES[name];
    pending.set(name, (async () => {
      const res = await fetch(url, {
        headers: { accept: 'application/json', ...headers },
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) throw new Error(`${new URL(url).host} antwortet mit HTTP ${res.status}`);
      const body = JSON.stringify({ fetchedAt: new Date().toISOString(), data: await res.json() });
      cache.set(name, { time: Date.now(), body });
      return body;
    })().finally(() => pending.delete(name)));
  }
  return pending.get(name);
}

http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];
  const name = url.startsWith('/api/') ? url.slice(5) : '';
  if (Object.hasOwn(SOURCES, name)) {
    try {
      const body = await load(name);
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      res.end(body);
    } catch (e) {
      console.error(e);
      res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: e.message }));
    }
  } else if (url === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    fs.createReadStream(PAGE).pipe(res);
  } else {
    res.writeHead(404).end();
  }
}).listen(PORT, () => console.log(`Dashboard: http://localhost:${PORT}`));
