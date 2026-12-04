const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = Number(process.env.PORT || 8080);
const ROOT = __dirname;
const YT_CACHE = path.join(os.tmpdir(), 'lyric-garden-yt');
fs.mkdirSync(YT_CACHE, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.mp4': 'audio/mp4',
  '.webm': 'audio/webm',
  '.opus': 'audio/ogg',
  '.ogg': 'audio/ogg'
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    ...CORS_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function isAllowedYtUrl(raw) {
  try {
    const u = new URL((raw || '').trim());
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    const h = u.hostname.toLowerCase();
    return h === 'youtu.be' || h === 'youtube.com' || h.endsWith('.youtube.com') || h.endsWith('.youtube-nocookie.com');
  } catch {
    return false;
  }
}

function spawnAsync(cmd, args, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { windowsHide: true });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      try { child.kill(); } catch {}
      reject(new Error('yt-dlp timed out'));
    }, timeoutMs);

    child.stdout.on('data', d => { stdout += d.toString(); });
    child.stderr.on('data', d => { stderr += d.toString(); });
    child.on('error', err => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', code => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr });
    });
  });
}

async function runYtDlp(args, timeoutMs = 120000) {
  try {
    return await spawnAsync('yt-dlp', args, timeoutMs);
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return await spawnAsync('python', ['-m', 'yt_dlp', ...args], timeoutMs);
    }
    throw err;
  }
}

function readBodyJson(req, limit = 8192) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > limit) {
        reject(new Error('Request too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

async function handleYtAudio(req, res) {
  let body;
  try {
    body = await readBodyJson(req);
  } catch (e) {
    return sendJson(res, 400, { ok: false, error: e.message });
  }

  const url = (body && body.url ? String(body.url) : '').trim();
  if (!isAllowedYtUrl(url)) {
    return sendJson(res, 400, { ok: false, error: 'Paste a valid YouTube or YouTube Music link.' });
  }

  try {
    const outTpl = path.join(YT_CACHE, '%(id)s.%(ext)s');
    const args = [
      '--no-playlist',
      '--no-warnings',
      '--js-runtimes', 'node',
      '-f', 'bestaudio[ext=m4a]/bestaudio[ext=webm]/bestaudio',
      '--print-json',
      '--no-simulate',
      '-o', outTpl,
      url
    ];
    const r = await runYtDlp(args);
    if (r.code !== 0) {
      const lines = (r.stderr || r.stdout || '').trim().split(/\r?\n/).filter(Boolean);
      const errMsg = lines.find(l => /ERROR:/i.test(l)) || lines[lines.length - 1] || 'yt-dlp failed';
      return sendJson(res, 502, { ok: false, error: errMsg.replace(/^ERROR:\s*/i, '').slice(0, 220) });
    }

    const jsonLine = r.stdout.trim().split(/\r?\n/).reverse().find(l => l.trim().startsWith('{'));
    if (!jsonLine) {
      return sendJson(res, 502, { ok: false, error: 'Could not read video metadata from yt-dlp.' });
    }
    const info = JSON.parse(jsonLine);
    const dlPath = (info.requested_downloads && info.requested_downloads[0] && info.requested_downloads[0].filepath)
      || info._filename
      || path.join(YT_CACHE, `${info.id}.${info.ext || 'm4a'}`);
    const resolved = path.resolve(dlPath);
    if (!resolved.startsWith(YT_CACHE) || !fs.existsSync(resolved)) {
      return sendJson(res, 500, { ok: false, error: 'Downloaded audio file not found in cache.' });
    }

    const base = path.basename(resolved);
    return sendJson(res, 200, {
      ok: true,
      id: info.id || '',
      filename: base,
      fileUrl: `/api/yt-file/${encodeURIComponent(base)}`,
      ext: path.extname(base).slice(1).toLowerCase() || (info.ext || 'm4a'),
      title: info.title || '',
      track: info.track || '',
      artist: info.artist || info.creator || '',
      uploader: info.uploader || info.channel || '',
      duration: Number(info.duration || 0)
    });
  } catch (e) {
    return sendJson(res, 500, { ok: false, error: e && e.message ? e.message : 'YouTube download failed' });
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS_HEADERS);
    res.end();
    return;
  }

  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

  if (req.method === 'GET' && urlPath === '/api/capabilities') {
    try {
      const r = await runYtDlp(['--version'], 5000);
      return sendJson(res, 200, { ok: true, ytDlp: r.code === 0, version: (r.stdout || '').trim() });
    } catch {
      return sendJson(res, 200, { ok: true, ytDlp: false });
    }
  }

  if (req.method === 'POST' && urlPath === '/api/yt-audio') {
    return handleYtAudio(req, res);
  }

  if (req.method === 'GET' && urlPath.startsWith('/api/yt-file/')) {
    const base = path.basename(urlPath.slice('/api/yt-file/'.length));
    const full = path.resolve(YT_CACHE, base);
    if (!base || !full.startsWith(YT_CACHE) || !fs.existsSync(full)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(full).toLowerCase();
    const stat = fs.statSync(full);
    res.writeHead(200, {
      ...CORS_HEADERS,
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': 'no-store'
    });
    fs.createReadStream(full).pipe(res);
    return;
  }

  const rel = (urlPath === '/' || urlPath === '/lyric-studio.html') ? 'index.html' : urlPath.replace(/^\/+/, '');
  const full = path.resolve(ROOT, rel);

  if (!full.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(full, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(full).toLowerCase();
    const hdrs = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
    if (ext === '.html' || ext === '.js' || ext === '.css') hdrs['Cache-Control'] = 'no-store';
    res.writeHead(200, hdrs);
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Lyric Garden running at http://localhost:${PORT}/`);
});
