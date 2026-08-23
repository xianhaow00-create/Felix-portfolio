// Minimal Node static server for dist-new (avoids python 0-byte-JS issue).
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, 'dist-new');
const PORT = Number(process.env.PORT || 4181);
const HOST = '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg':  'image/svg+xml',
  '.mp4':  'video/mp4',
  '.ico':  'image/x-icon',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
  '.txt':  'text/plain; charset=utf-8',
};

http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const full = path.join(ROOT, p);
  if (path.relative(ROOT, full).startsWith('..')) {
    res.statusCode = 403;
    return res.end('403');
  }
  fs.stat(full, (err, st) => {
    if (err || !st.isFile()) {
      res.statusCode = 404;
      return res.end('404');
    }
    res.setHeader('Content-Type', MIME[path.extname(full).toLowerCase()] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-cache');
    fs.createReadStream(full).pipe(res);
  });
}).listen(PORT, HOST, () => {
  console.log(`serving ${ROOT}`);
  console.log(`http://${HOST}:${PORT}/`);
});