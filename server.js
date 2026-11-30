const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const HTML_PATH = path.join(__dirname, 'index.html');

function safeRoom(raw) {
  return String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const urlPath = (req.url || '/').split('?')[0];

  const STATIC = {
    '/': ['index.html', 'text/html; charset=utf-8'],
    '/index.html': ['index.html', 'text/html; charset=utf-8'],
    '/manifest.json': ['manifest.json', 'application/manifest+json; charset=utf-8'],
    '/sw.js': ['sw.js', 'application/javascript; charset=utf-8'],
    '/icon-192.png': ['icon-192.png', 'image/png'],
    '/icon-512.png': ['icon-512.png', 'image/png']
  };
  if (STATIC[urlPath]) {
    const [fileName, mime] = STATIC[urlPath];
    fs.readFile(path.join(__dirname, fileName), (err, data) => {
      if (err) {
        res.writeHead(404);
        return res.end(fileName + ' not found');
      }
      res.writeHead(200, { 'Content-Type': mime });
      res.end(data);
    });
    return;
  }

  if (urlPath === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true }));
  }

  if (urlPath.startsWith('/api/sync/')) {
    const room = safeRoom(decodeURIComponent(urlPath.slice('/api/sync/'.length)));
    if (!room) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Invalid room code' }));
    }
    const file = path.join(DATA_DIR, room + '.json');

    if (req.method === 'GET') {
      if (!fs.existsSync(file)) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end('null');
      }
      fs.readFile(file, 'utf8', (err, content) => {
        if (err) {
          res.writeHead(500);
          return res.end('Read error');
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(content || 'null');
      });
      return;
    }

    if (req.method === 'PUT') {
      let body = '';
      req.on('data', chunk => {
        body += chunk;
        if (body.length > 2 * 1024 * 1024) req.destroy();
      });
      req.on('end', () => {
        try {
          JSON.parse(body);
          fs.writeFile(file, body, 'utf8', err => {
            if (err) {
              res.writeHead(500);
              return res.end('Write error');
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: true }));
          });
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid JSON' }));
        }
      });
      return;
    }
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Ghar Kharcha Manager running at http://localhost:${PORT}`);
});
