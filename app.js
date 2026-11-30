// Production server for the built Vite app (dist/).
// Listens on process.env.PORT (required by Yantra Hosted) and falls back to
// index.html for unknown paths so client-side routes (react-router) work.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist');
const port = Number(process.env.PORT) || 8080;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

async function send(res, file) {
  const body = await readFile(file);
  res.writeHead(200, {
    'Content-Type': types[path.extname(file)] || 'application/octet-stream',
    'Content-Length': body.length,
    'Cache-Control': file.includes(`${path.sep}assets${path.sep}`)
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const requested = path.normalize(path.join(root, urlPath));
    if (!requested.startsWith(root)) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    let file = requested;
    const info = await stat(file).catch(() => null);
    if (!info || info.isDirectory()) {
      file = path.join(root, 'index.html');
    }
    await send(res, file);
  } catch (err) {
    console.error(err);
    res.writeHead(500).end('Internal Server Error');
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`ShopEase listening on port ${port}`);
});
