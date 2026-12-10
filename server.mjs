import { createServer } from 'node:http';
import { WebSocket, WebSocketServer } from 'ws';

const key = process.env.GEMINI_API_KEY;
const origin = process.env.SHOWCASE_ORIGIN || 'https://enviroos-showcase.onrender.com';
const textModel = process.env.GEMINI_TEXT_MODEL || 'gemini-3.5-flash-lite';
const liveModel = process.env.GEMINI_LIVE_MODEL || 'gemini-3.1-flash-live-preview';
const sockets = new WebSocketServer({ noServer: true, maxPayload: 65_536 });
const counts = new Map();
let activeCalls = 0;

function allowed(req, action) {
  const hour = Math.floor(Date.now() / 3_600_000);
  const ip = req.headers['x-forwarded-for']?.split(',').at(-1)?.trim() || req.socket.remoteAddress;
  const global = counts.get(action);
  if (global?.hour !== hour) {
    for (const [id, bucket] of counts) if (bucket.hour !== hour) counts.delete(id);
  }
  const limit = action === 'live' ? [3, 24] : [25, 160];
  const bucket = counts.get(action) || { hour, hits: 0 };
  const clientId = action + ':' + ip;
  const client = counts.get(clientId) || { hour, hits: 0 };
  if (client.hits >= limit[0] || bucket.hits >= limit[1]) return false;
  bucket.hits++;
  client.hits++;
  counts.set(action, bucket);
  counts.set(clientId, client);
  return true;
}

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

const service = createServer(async (req, res) => {
  if (req.url === '/health') {
    if (req.headers.origin === origin) res.setHeader('Access-Control-Allow-Origin', origin);
    return json(res, 200, { ready: Boolean(key) });
  }
  if (req.url !== '/agri/text') return json(res, 404, { error: 'Not found' });
  if (req.headers.origin !== origin) return json(res, 403, { error: 'Origin not allowed' });
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204).end(); return; }
  if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) return json(res, 405, { error: 'Expected JSON POST' });
  if (!key || !allowed(req, 'text')) return json(res, key ? 429 : 503, { error: 'Agri AI temporarily unavailable' });
  try {
    const parts = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 2_000_000) { json(res, 413, { error: 'Request too large' }); return; }
      parts.push(chunk);
    }
    const body = JSON.parse(Buffer.concat(parts).toString());
    const contents = body.contents;
    if (!Array.isArray(contents) || contents.length < 1 || contents.length > 12) return json(res, 400, { error: 'Invalid conversation' });
    const messages = contents.map(item => {
      if (!['user', 'model'].includes(item.role) || !Array.isArray(item.parts) || item.parts.length > 2) throw Error('Invalid message');
      return { role: item.role, parts: item.parts.map(part => {
        if (typeof part.text === 'string' && part.text.length <= 20_000) return { text: part.text };
        if (item.role === 'user' && part.inlineData?.mimeType === 'image/jpeg' &&
            typeof part.inlineData.data === 'string' && part.inlineData.data.length <= 1_500_000) return { inlineData: part.inlineData };
        throw Error('Invalid content');
      }) };
    });
    const instruction = body.systemInstruction?.parts?.[0]?.text;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(textModel)}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.timeout(30_000),
      body: JSON.stringify({ contents: messages, generationConfig: { maxOutputTokens: 770 },
        systemInstruction: { parts: [{ text: 'You are Agri, a farm assistant for an illustrative demo. Never operate hardware. ' + (typeof instruction === 'string' ? instruction.slice(0, 1000) : '') }] },
      }),
    });
    if (!response.ok) {
      console.warn('Gemini text request returned HTTP', response.status);
      return json(res, 502, { error: 'Agri AI provider unavailable' });
    }
    json(res, 200, await response.json());
  } catch {
    if (!res.headersSent) json(res, 400, { error: 'Request could not be processed' });
  }
});

service.on('upgrade', (req, socket, head) => {
  if (req.url !== '/agri/live' || req.headers.origin !== origin || !key || activeCalls >= 3 || !allowed(req, 'live')) {
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    return;
  }
  sockets.handleUpgrade(req, socket, head, client => {
    activeCalls++;
    const url = new URL('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent');
    url.searchParams.set('key', key);
    const upstream = new WebSocket(url, { maxPayload: 1048576, handshakeTimeout: 12000 });
    let first;
    let configured = false;
    let bytes = 0;
    const timeout = setTimeout(() => client.close(1000), 120_000);
    function forwardSetup() {
      if (!first || configured || upstream.readyState !== WebSocket.OPEN) return;
      configured = true;
      upstream.send(JSON.stringify({ setup: {
        model: 'models/' + liveModel,
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } } },
        systemInstruction: { parts: [{ text: 'You are Agri, a farm assistant for an illustrative demo. Never operate hardware. ' + first }] },
        inputAudioTranscription: {}, outputAudioTranscription: {},
      } }));
    }
    client.on('message', message => {
      bytes += message.length;
      if (bytes > 6_000_000 || upstream.bufferedAmount > 262144) { client.close(1008); return; }
      try {
        const data = JSON.parse(message.toString());
        if (!configured && first === undefined && data.setup) {
          first = String(data.setup.systemInstruction?.parts?.[0]?.text ?? '').slice(0, 1000) || 'Reply briefly.';
          forwardSetup();
        } else if (configured && upstream.readyState === WebSocket.OPEN) {
          const audio = data.realtimeInput?.audio;
          if (audio?.mimeType === 'audio/pcm;rate=16000' && typeof audio.data === 'string') {
            upstream.send(JSON.stringify({ realtimeInput: { audio } }));
          }
        }
      } catch { client.close(1008); }
    });
    upstream.on('open', forwardSetup);
    upstream.on('message', (message, binary) => {
      if (client.readyState === WebSocket.OPEN) client.send(message, { binary });
    });
    upstream.on('error', () => client.close(1011));
    upstream.on('close', code => client.close(code === 1000 ? 1000 : 1011));
    client.on('error', () => client.terminate());
    client.on('close', () => { activeCalls--; clearTimeout(timeout); upstream.terminate(); });
  });
});

service.listen(Number(process.env.PORT || 4390), '0.0.0.0');
