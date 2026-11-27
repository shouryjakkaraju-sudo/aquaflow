import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
loadEnv(path.join(__dirname, '.env'));

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';
const AI_BASE_URL = (process.env.LOCAL_AI_BASE_URL || 'http://127.0.0.1:1235/v1').replace(/\/$/, '');
const AI_MODEL = (process.env.LOCAL_AI_MODEL || '').trim();
const AI_API_KEY = (process.env.LOCAL_AI_API_KEY || '').trim();
const MUNICIPALITY_API_URL = (process.env.MUNICIPALITY_API_URL || '').trim();
let lastMunicipalityState = { mode: 'demo', message: 'Demo schedule is active.' };

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    if (index < 1) continue;
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function json(res, status, value) {
  const body = JSON.stringify(value);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(body);
}

function readBody(req, maxBytes = 32_000) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (Buffer.byteLength(body) > maxBytes) {
        reject(new Error('Request body too large.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch { reject(new Error('Request body must be valid JSON.')); }
    });
    req.on('error', reject);
  });
}

function demoSchedules() {
  const rows = [];
  const seeds = [
    ['Lakeview Colony', 'North Zone', 0, '06:00', '08:00', 'Scheduled'],
    ['Lakeview Colony', 'North Zone', 2, '06:00', '08:00', 'Scheduled'],
    ['Lakeview Colony', 'North Zone', 4, '06:00', '08:00', 'Scheduled'],
    ['Green Park', 'Central Zone', 1, '05:30', '07:30', 'Scheduled'],
    ['Green Park', 'Central Zone', 4, '05:30', '07:30', 'Scheduled'],
    ['Old Town', 'South Zone', 1, '07:00', '09:00', 'Maintenance'],
    ['Old Town', 'South Zone', 5, '07:00', '09:00', 'Scheduled'],
    ['Meadow Gardens', 'West Zone', 3, '06:30', '08:30', 'Scheduled'],
    ['Meadow Gardens', 'West Zone', 6, '06:30', '08:30', 'Scheduled']
  ];
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  for (const [area, zone, offset, startTime, endTime, status] of seeds) {
    const date = new Date(base);
    date.setDate(base.getDate() + offset);
    rows.push({
      id: `${area.toLowerCase().replace(/\W+/g, '-')}-${date.toISOString().slice(0, 10)}`,
      area, zone, date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`, startTime, endTime, status,
      note: status === 'Maintenance' ? 'Short service interruption expected during scheduled maintenance.' : 'Planned municipal water-supply window.'
    });
  }
  return rows.sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
}

function normalizeSchedules(payload) {
  const records = Array.isArray(payload) ? payload
    : Array.isArray(payload?.schedules) ? payload.schedules
    : Array.isArray(payload?.data) ? payload.data
    : Array.isArray(payload?.result?.schedules) ? payload.result.schedules
    : null;
  if (!records) throw new Error('The municipality response did not contain a schedules array. See the API format in README.md.');
  return records.map((item, index) => {
    const date = item.date || item.supplyDate || item.scheduledDate || item.deliveryDate;
    const startTime = item.startTime || item.start || item.from || item.windowStart || '—';
    const endTime = item.endTime || item.end || item.to || item.windowEnd || '—';
    const area = item.area || item.ward || item.locality || item.zoneName || item.location || 'Unassigned area';
    if (!date) throw new Error(`Municipality record ${index + 1} is missing a date field.`);
    const normalizedDate = String(date).slice(0, 10);
    return {
      id: String(item.id || item.scheduleId || `${area}-${normalizedDate}-${index}`).replace(/[^a-zA-Z0-9_-]/g, '-'),
      area: String(area),
      zone: String(item.zone || item.circle || item.division || 'Municipal area'),
      date: normalizedDate,
      startTime: String(startTime),
      endTime: String(endTime),
      status: String(item.status || item.state || 'Scheduled'),
      note: String(item.note || item.message || item.remarks || 'Municipality-provided supply schedule.')
    };
  }).sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
}

async function municipalityHeaders() {
  const headers = { Accept: 'application/json' };
  const key = (process.env.MUNICIPALITY_API_KEY || '').trim();
  if (key) {
    const name = process.env.MUNICIPALITY_AUTH_HEADER || 'Authorization';
    const scheme = process.env.MUNICIPALITY_AUTH_SCHEME ?? 'Bearer';
    headers[name] = scheme ? `${scheme} ${key}` : key;
  }
  const extra = process.env.MUNICIPALITY_EXTRA_HEADERS_JSON || '{}';
  try { Object.assign(headers, JSON.parse(extra)); }
  catch { throw new Error('MUNICIPALITY_EXTRA_HEADERS_JSON must be valid JSON.'); }
  return headers;
}

async function getSchedules() {
  if (!MUNICIPALITY_API_URL) {
    lastMunicipalityState = { mode: 'demo', message: 'Demo schedule is active. No municipality API endpoint has been configured.' };
    return { schedules: demoSchedules(), source: 'demo', sourceLabel: 'DEMO DATA', sourceMessage: lastMunicipalityState.message, fetchedAt: new Date().toISOString() };
  }
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const response = await fetch(MUNICIPALITY_API_URL, { headers: await municipalityHeaders(), signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) throw new Error(`Municipality endpoint returned HTTP ${response.status}.`);
    const payload = await response.json();
    const schedules = normalizeSchedules(payload);
    lastMunicipalityState = { mode: 'live', message: 'Connected to the configured municipality data endpoint.' };
    return { schedules, source: 'live', sourceLabel: 'LIVE MUNICIPAL DATA', sourceMessage: lastMunicipalityState.message, fetchedAt: new Date().toISOString() };
  } catch (error) {
    const message = error.name === 'AbortError' ? 'Municipality API timed out.' : error.message;
    lastMunicipalityState = { mode: 'demo', message: `Municipality connection failed: ${message}` };
    return { schedules: demoSchedules(), source: 'demo', sourceLabel: 'DEMO DATA', sourceMessage: `${lastMunicipalityState.message} Showing sample schedules instead.`, fetchedAt: new Date().toISOString() };
  }
}

async function getAIStatus() {
  try {
    const response = await fetch(`${AI_BASE_URL}/models`, {
      headers: AI_API_KEY ? { Authorization: `Bearer ${AI_API_KEY}` } : {},
      signal: AbortSignal.timeout(2200)
    });
    if (!response.ok) return { connected: false, model: AI_MODEL || null, baseUrl: AI_BASE_URL, message: `Local AI endpoint returned HTTP ${response.status}.` };
    const payload = await response.json();
    const model = AI_MODEL || payload?.data?.[0]?.id || payload?.models?.[0]?.name || null;
    return { connected: true, model, baseUrl: AI_BASE_URL, message: model ? `Connected · ${model}` : 'Local AI server is responding.' };
  } catch {
    return { connected: false, model: AI_MODEL || null, baseUrl: AI_BASE_URL, message: 'Local AI is not reachable. Start the model server or update .env.' };
  }
}

async function askLocalAI({ message, area, schedules, source }) {
  const status = await getAIStatus();
  if (!status.connected) throw new Error(status.message);
  const usable = (Array.isArray(schedules) ? schedules : []).slice(0, 30).map(s => ({
    area: s.area, date: s.date, start: s.startTime, end: s.endTime, status: s.status, note: s.note
  }));
  const system = [
    'You are AquaFlow, a helpful municipal water-supply information assistant.',
    'Answer in clear, friendly language. Use only the supplied schedule context for claims about dates, times, localities, and service status.',
    'Never invent a supply date, time, outage, official update, or municipal policy.',
    'If the schedule is demo data, clearly say it is sample information and not an official municipal notice.',
    'If the requested locality or date is not in the supplied data, say that the schedule does not contain it.',
    'Do not claim to control valves, pumps, meters, or municipal infrastructure. This is an information service only.',
    `Selected locality: ${area || 'Not specified'}.`,
    `Schedule source: ${source === 'live' ? 'Live municipality API data' : 'DEMO / SAMPLE DATA (not official)'}.`,
    `Schedule context: ${JSON.stringify(usable)}`
  ].join('\n');
  const body = { messages: [{ role: 'system', content: system }, { role: 'user', content: String(message).slice(0, 4000) }], temperature: 0.2, max_tokens: 450 };
  if (AI_MODEL) body.model = AI_MODEL;
  const response = await fetch(`${AI_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(AI_API_KEY ? { Authorization: `Bearer ${AI_API_KEY}` } : {}) },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(45000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.error?.message || `Local AI returned HTTP ${response.status}.`);
  const answer = payload?.choices?.[0]?.message?.content;
  if (!answer) throw new Error('The local model returned an empty response. Check that a chat model is loaded.');
  return { answer, model: payload?.model || status.model || 'Local model' };
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.json': 'application/json; charset=utf-8'
};

async function handle(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname === '/api/health' && req.method === 'GET') {
    const ai = await getAIStatus();
    return json(res, 200, { ok: true, app: 'AquaFlow', ai, municipality: lastMunicipalityState, municipalityConfigured: Boolean(MUNICIPALITY_API_URL), time: new Date().toISOString() });
  }
  if (url.pathname === '/api/schedules' && req.method === 'GET') return json(res, 200, await getSchedules());
  if (url.pathname === '/api/assistant' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      if (!body.message || typeof body.message !== 'string') return json(res, 400, { error: 'Please enter a message.' });
      const data = await getSchedules();
      const result = await askLocalAI({ message: body.message, area: body.area, schedules: data.schedules, source: data.source });
      return json(res, 200, { ...result, source: data.source });
    } catch (error) {
      return json(res, 503, { error: error.message || 'Unable to contact the local AI server.' });
    }
  }
  if (url.pathname.startsWith('/api/')) return json(res, 404, { error: 'API route not found.' });

  let requested = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
  const safe = path.normalize(requested).replace(/^([.][.][/\\])+/, '');
  const file = path.resolve(PUBLIC_DIR, `.${safe.startsWith('/') ? safe : `/${safe}`}`);
  if (file !== PUBLIC_DIR && !file.startsWith(PUBLIC_DIR + path.sep)) return json(res, 403, { error: 'Forbidden.' });
  fs.readFile(file, (error, content) => {
    if (error) return json(res, 404, { error: 'Page not found.' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  handle(req, res).catch(error => {
    console.error(error);
    if (!res.headersSent) json(res, 500, { error: 'Unexpected server error.' });
  });
});
server.listen(PORT, HOST, () => {
  console.log(`\n  AquaFlow is running at http://localhost:${PORT}`);
  console.log(`  Local AI endpoint: ${AI_BASE_URL}`);
  console.log(`  Municipality API: ${MUNICIPALITY_API_URL ? 'configured' : 'demo mode'}\n`);
});
