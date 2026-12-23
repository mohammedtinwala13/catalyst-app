// Tiny dependency-free static server used by the Playwright tests (and handy for local preview: `npm start`).
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const port = Number(process.env.PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2'
};

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const cleanPath = url.pathname.replace(/\/+$/, '') || '/';
    let filePath;
    if (cleanPath === '/admin/waitlist' || cleanPath === '/admin') {
      filePath = join(root, 'admin', 'waitlist.html');
    } else {
      filePath = normalize(join(root, decodeURIComponent(url.pathname)));
    }
    if (!filePath.startsWith(root)) { res.writeHead(403).end('Forbidden'); return; }
    if ((await stat(filePath).catch(() => null))?.isDirectory()) filePath = join(filePath, 'index.html');
    const body = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': types[extname(filePath)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body);
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found'); }
}).listen(port, () => console.log(`CATALYST preview on http://localhost:${port}`));
