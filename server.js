import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }

  let reqPath;
  try {
    reqPath = decodeURIComponent(req.path);
  } catch {
    return next();
  }

  if (reqPath === '/') {
    return res.sendFile(path.join(__dirname, 'index.html'));
  }

  if (!reqPath.endsWith('/') && !path.extname(reqPath)) {
    const candidate = path.resolve(__dirname, '.' + reqPath + '.html');
    if (candidate.startsWith(__dirname + path.sep) && fs.existsSync(candidate)) {
      return res.sendFile(candidate);
    }
  }

  next();
});

app.use(express.static(__dirname, { extensions: ['html'], redirect: false }));

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
