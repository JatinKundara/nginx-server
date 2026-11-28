const http = require('http');
const fs = require('fs');
const path = require('path');

const port = 3000;
const root = path.join(__dirname, 'public');

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png'
};

const send = (res, status, body, type = 'text/plain') => {
  res.writeHead(status, { 'Content-Type': type });
  res.end(body);
};

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    return send(res, 400, '400 Bad Request');
  }

  const filepath = path.join(root, pathname === '/' ? 'index.html' : pathname);

  // block access outside the public folder
  if (!filepath.startsWith(root + path.sep)) {
    return send(res, 403, '403 Forbidden');
  }

  const extName = path.extname(filepath).toLowerCase();
  const contentType = mimeTypes[extName] || 'application/octet-stream';

  fs.readFile(filepath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') return send(res, 404, '404 File Not Found');
      return send(res, 500, '500 Server Error');
    }
    send(res, 200, content, contentType);
  });
});

server.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});