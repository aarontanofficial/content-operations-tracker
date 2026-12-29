import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { spawn } from 'node:child_process';
import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';

const HOST = '127.0.0.1', PORT = 43127;
const ORIGIN = 'https://aarontanofficial.github.io';
const ROOT = path.join(os.homedir(), '.content-ops-openart');
const JOBS = path.join(ROOT, 'jobs');
const TOKEN_FILE = path.join(ROOT, 'worker-token');
const OPENART = process.env.OPENART_BIN || 'openart';
const MODELS = {
  image: { id: 'muse-image-2', mode: 'text2image', baseCredits: 8 },
  video: { id: 'vivix-w1', mode: 'text2video', baseCredits: 25 }
};

await fs.mkdir(JOBS, { recursive: true });
let token;
try { token = (await fs.readFile(TOKEN_FILE, 'utf8')).trim(); }
catch {
  token = randomBytes(32).toString('hex');
  await fs.writeFile(TOKEN_FILE, token, { mode: 0o600, flag: 'wx' });
  console.log('\nContent Ops OpenArt pairing token (enter this in AI Studio):\n' + token + '\n');
}
if (!token) throw new Error('Worker pairing token is empty.');

function runCli(args, timeoutMs = 1200000) {
  return new Promise((resolve, reject) => {
    const child = spawn(OPENART, args, { windowsHide: true, shell: false, cwd: ROOT });
    let stdout = '', stderr = '', done = false;
    const timer = setTimeout(() => { child.kill(); finish(new Error('OpenArt command timed out.')); }, timeoutMs);
    function finish(err, code = 0) {
      if (done) return; done = true; clearTimeout(timer);
      if (err) reject(err);
      else if (code !== 0) reject(new Error((stderr || stdout || 'OpenArt command failed.').slice(-3000)));
      else resolve({ stdout, stderr });
    }
    child.stdout.on('data', d => { stdout = (stdout + d.toString()).slice(-20000); });
    child.stderr.on('data', d => { stderr = (stderr + d.toString()).slice(-12000); });
    child.on('error', e => finish(new Error('Could not start OpenArt CLI. Confirm it is installed and available in PATH. ' + e.message)));
    child.on('close', code => finish(null, code));
  });
}
function safeEqual(a, b) {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length === y.length && timingSafeEqual(x, y);
}
function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}
function cors(req, res) {
  if (req.headers.origin !== ORIGIN) return false;
  res.setHeader('Access-Control-Allow-Origin', ORIGIN);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  res.setHeader('Access-Control-Max-Age', '600');
  return true;
}
async function body(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk.toString();
    if (raw.length > 65536) throw new Error('Request too large.');
  }
  return raw ? JSON.parse(raw) : {};
}
function auth(req) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') && safeEqual(h.slice(7), token);
}
function fileType(file) {
  const ext = path.extname(file).toLowerCase();
  return ({ '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.mp4':'video/mp4', '.webm':'video/webm' })[ext] || '';
}
async function firstOutput(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { const found = await firstOutput(full); if (found) return found; }
    else if (fileType(full)) return full;
  }
  return null;
}
const server = http.createServer(async (req, res) => {
  if (!cors(req, res)) return send(res, 403, { error: 'Origin not allowed.' });
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, 'http://' + HOST + ':' + PORT);
  if (url.pathname === '/health' && req.method === 'GET') return send(res, 200, { ok: true, service: 'Content Ops OpenArt Worker' });
  if (!auth(req)) return send(res, 401, { error: 'Pairing token is missing or invalid.' });
  try {
    if (url.pathname === '/status' && req.method === 'GET') {
      const r = await runCli(['account', '--json'], 20000);
      return send(res, 200, { connected: true, account: r.stdout.slice(0, 6000) });
    }
    if (url.pathname === '/quote' && req.method === 'POST') {
      const b = await body(req), kind = b.kind;
      if (!MODELS[kind]) return send(res, 400, { error: 'Unsupported media type.' });
      const m = MODELS[kind];
      const r = await runCli(['model','cost','--model',m.id,'--mode',m.mode,'--json'], 30000);
      const match = r.stdout.match(/(?:totalCredits|credits|total_credits)\s*["=: ]+\s*(\d+)/i) || r.stdout.match(/\b(\d+)\s+credits\b/i);
      return send(res, 200, { model:m.id, mode:m.mode, credits:match ? Number(match[1]) : m.baseCredits, config:'model defaults · one output', note:'Other settings or output counts can change the final cost.' });
    }
    if (url.pathname === '/generate' && req.method === 'POST') {
      const b = await body(req), kind = b.kind, prompt = String(b.prompt || '').trim();
      if (!MODELS[kind]) return send(res, 400, { error: 'Unsupported media type.' });
      if (!prompt || prompt.length > 5000) return send(res, 400, { error: 'Prompt must contain 1–5000 characters.' });
      const m = MODELS[kind], id = randomUUID(), dir = path.join(JOBS, id);
      await fs.mkdir(dir, { recursive: true });
      const args = ['generate', kind, prompt, '--model', m.id, '--output', dir, '--json', '--yes', '--timeout', '20m'];
      const result = await runCli(args, 1250000);
      const file = await firstOutput(dir);
      if (!file) throw new Error('OpenArt finished but no supported media file was downloaded. CLI output: ' + result.stdout.slice(-2500));
      const stat = await fs.stat(file);
      return send(res, 200, { jobId:id, model:m.id, mediaType:kind, mimeType:fileType(file), bytes:stat.size, assetUrl:'/asset/'+id });
    }
    const assetMatch = url.pathname.match(/^\/asset\/([0-9a-f-]{36})$/i);
    if (assetMatch && req.method === 'GET') {
      const file = await firstOutput(path.join(JOBS, assetMatch[1]));
      if (!file) return send(res, 404, { error: 'Generated asset not found.' });
      const mime = fileType(file), stat = await fs.stat(file);
      res.writeHead(200, { 'Content-Type':mime, 'Content-Length':stat.size, 'Cache-Control':'no-store', 'Content-Disposition':'attachment; filename="openart-output'+path.extname(file)+'"' });
      return createReadStream(file).pipe(res);
    }
    return send(res, 404, { error: 'Not found.' });
  } catch (e) {
    return send(res, 500, { error: String(e?.message || e).slice(0, 4000) });
  }
});
server.listen(PORT, HOST, () => console.log('Content Ops OpenArt Worker listening on http://' + HOST + ':' + PORT));
