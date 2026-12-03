'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
const { Networks } = require('@stellar/stellar-sdk');
const { makeSoroban } = require('./soroban');
const { verifySignedMessage } = require('./auth');

const PORT = Number(process.env.PORT || 8787);
const BLOBS_DIR = process.env.BLOBS_DIR
  ? path.resolve(process.env.BLOBS_DIR)
  : path.join(__dirname, 'blobs');
const PUBLIC_URL = process.env.PUBLIC_URL || `http://localhost:${PORT}`;
const CONTRACT_ID = process.env.CONTRACT_ID;

if (!CONTRACT_ID) {
  console.error('CONTRACT_ID is required in .env');
  process.exit(1);
}

fs.mkdirSync(BLOBS_DIR, { recursive: true });

const soroban = makeSoroban({
  rpcUrl: process.env.SOROBAN_RPC_URL || 'https://soroban-testnet.stellar.org',
  networkPassphrase: process.env.NETWORK_PASSPHRASE || Networks.TESTNET,
  contractId: CONTRACT_ID,
  simulationSecret: process.env.SIMULATION_SECRET || undefined,
});

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function blobPath(cid) {
  return path.join(BLOBS_DIR, `${cid}.bin`);
}

function authHeaders(req) {
  return {
    address: req.get('X-Stellar-Address'),
    signature: req.get('X-Stellar-Signature'),
    timestamp: req.get('X-Stellar-Timestamp'),
  };
}

const app = express();
app.use(cors());
app.use(express.raw({ type: 'application/octet-stream', limit: '200mb' }));

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    blobs: fs.readdirSync(BLOBS_DIR).length,
    public_url: PUBLIC_URL,
    contract_id: CONTRACT_ID,
  });
});

// Subida del blob cifrado. Solo el autor registrado on-chain puede subirlo.
app.post('/blob/:cid', async (req, res) => {
  try {
    const cid = String(req.params.cid).toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(cid)) {
      return res.status(400).json({ error: 'invalid cid' });
    }
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      return res.status(400).json({ error: 'empty body' });
    }

    const h = authHeaders(req);
    const message = `ss-upload:${cid}:${h.timestamp}`;
    if (!verifySignedMessage(h.address, message, h.signature, h.timestamp)) {
      return res.status(401).json({ error: 'bad signature' });
    }

    const author = await soroban.getAssetAuthor(cid);
    if (!author || author !== h.address) {
      return res.status(403).json({ error: 'not the registered author' });
    }

    const actual = sha256(req.body);
    if (actual !== cid) {
      return res.status(400).json({ error: 'cid mismatch', actual });
    }

    fs.writeFileSync(blobPath(cid), req.body);
    return res.status(201).json({ ok: true, cid, size: req.body.length });
  } catch (e) {
    console.error('upload error', e);
    return res.status(500).json({ error: e.message });
  }
});

// Descarga del blob cifrado. Exige firma Stellar y acceso liberado on-chain.
app.get('/blob/:cid', async (req, res) => {
  try {
    const cid = String(req.params.cid).toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(cid)) {
      return res.status(400).json({ error: 'invalid cid' });
    }

    const h = authHeaders(req);
    const message = `ss-download:${cid}:${h.timestamp}`;
    if (!verifySignedMessage(h.address, message, h.signature, h.timestamp)) {
      return res.status(401).json({ error: 'bad signature' });
    }

    const allowed = await soroban.canDownload(cid, h.address);
    if (!allowed) {
      return res.status(403).json({ error: 'no released access' });
    }

    const p = blobPath(cid);
    if (!fs.existsSync(p)) {
      return res.status(404).json({ error: 'blob not stored here' });
    }

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', fs.statSync(p).size);
    fs.createReadStream(p).pipe(res);
  } catch (e) {
    console.error('download error', e);
    return res.status(500).json({ error: e.message });
  }
});

const server = http.createServer(app);
const wss = new WebSocket.Server({ server, path: '/peers' });
const peersByCid = new Map(); // cid -> Map<ws, url>

function broadcast(obj) {
  const data = JSON.stringify(obj);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) client.send(data);
  }
}

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === 'announce' && typeof msg.cid === 'string' && typeof msg.url === 'string') {
      const cid = msg.cid.toLowerCase();
      if (!peersByCid.has(cid)) peersByCid.set(cid, new Map());
      peersByCid.get(cid).set(ws, msg.url);
      broadcast({ type: 'peer', cid, url: msg.url });
    } else if (msg.type === 'want' && typeof msg.cid === 'string') {
      const cid = msg.cid.toLowerCase();
      const m = peersByCid.get(cid);
      const urls = m ? Array.from(m.values()) : [];
      ws.send(JSON.stringify({ type: 'peers', cid, urls }));
    }
  });

  ws.on('close', () => {
    for (const [cid, m] of peersByCid) {
      m.delete(ws);
      if (m.size === 0) peersByCid.delete(cid);
    }
  });
});

setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, 30000);

server.listen(PORT, () => {
  console.log(`seed node escuchando en :${PORT}`);
  console.log(`blobs: ${BLOBS_DIR}`);
  console.log(`public url: ${PUBLIC_URL}`);
  console.log(`contract: ${CONTRACT_ID}`);
});
