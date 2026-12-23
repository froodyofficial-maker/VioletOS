// Serves dist/ the way GitHub Pages will: under the base path, with 404.html for anything missing.
//   node serve.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist');
const BASE = process.env.BASE_PATH || '/VioletOS/';
const PORT = Number(process.argv[2]) || 4173;
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', webmanifest: 'application/manifest+json', xml: 'application/xml', txt: 'text/plain', avif: 'image/avif', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', ico: 'image/x-icon', woff2: 'font/woff2' };

createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (url === '/' || url + '/' === BASE) { res.writeHead(302, { location: BASE }); return res.end(); }
  let file = url.startsWith(BASE) ? path.join(DIST, url.slice(BASE.length)) : null;
  try {
    if (!file || !file.startsWith(DIST)) throw 0;
    if ((await stat(file)).isDirectory()) {
      if (!url.endsWith('/')) { res.writeHead(301, { location: url + '/' }); return res.end(); }
      file = path.join(file, 'index.html');
    }
    let body = await readFile(file);
    const headers = { 'content-type': TYPES[file.split('.').pop()] || 'application/octet-stream', 'cache-control': 'max-age=600' };
    if (/\.(html|css|js|json|xml|txt|webmanifest)$/.test(file) && /gzip/.test(req.headers['accept-encoding'] || '')) {
      body = gzipSync(body);
      headers['content-encoding'] = 'gzip';
    }
    res.writeHead(200, headers);
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': TYPES.html });
    res.end(await readFile(path.join(DIST, '404.html')).catch(() => 'Not found'));
  }
}).listen(PORT, () => console.log(`VioletOS site: http://localhost:${PORT}${BASE}`));
