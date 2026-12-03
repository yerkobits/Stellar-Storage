'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const fs = require('fs');
const crypto = require('crypto');
const { Networks } = require('@stellar/stellar-sdk');
const { makeSoroban } = require('./soroban');
const { signMessage } = require('./auth');

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        out[key] = next;
        i++;
      } else {
        out[key] = true;
      }
    } else {
      out._.push(a);
    }
  }
  return out;
}

function need(a, name) {
  if (!a[name]) throw new Error(`falta --${name}`);
  return a[name];
}

function passphrase(n) {
  if (!n) return Networks.TESTNET;
  if (n === 'testnet') return Networks.TESTNET;
  if (n === 'mainnet' || n === 'public') return Networks.PUBLIC;
  return n;
}

function sorobanFrom(a) {
  return makeSoroban({
    rpcUrl: need(a, 'rpc'),
    networkPassphrase: passphrase(a.network),
    contractId: need(a, 'contract'),
    simulationSecret: a['sim-secret'] || undefined,
  });
}

function usage() {
  console.log(`
Uso:
  node backend/p2p/ss_client.js <comando> [opciones]

Comandos:
  keygen       --out buyer.pem
  encrypt      --in archivo --blob-out blob.bin --key-out key.json
  decrypt      --in blob.bin --key key.json --out archivo
  wrap         --key key.json --buyer-pub HEX --out wrapped.hex
  unwrap       --wrapped wrapped.hex --priv buyer.pem --commitment HEX --out key.json
  upload       --blob blob.bin --seed URL --secret S...
  download     --cid HEX --seed URL --secret S... --out blob.bin [--peers URL1,URL2]
  wrapped-key  --cid HEX --buyer G... --rpc URL --contract C... [--network testnet]
  buyer-pubkey --cid HEX --buyer G... --rpc URL --contract C... [--network testnet]
  commitment   --cid HEX --rpc URL --contract C... [--network testnet]
  access       --cid HEX --buyer G... --rpc URL --contract C... [--network testnet]
  announce     --seed ws://.../peers --cid HEX --url http://tu-peer:8787
  peers        --seed ws://.../peers --cid HEX
`);
}

async function main() {
  if (typeof fetch !== 'function') {
    throw new Error('Se requiere Node 18+ (fetch global).');
  }

  const a = parseArgs(process.argv.slice(2));
  const cmd = a._[0];
  if (!cmd) {
    usage();
    return;
  }

  switch (cmd) {
    case 'keygen': {
      const out = need(a, 'out');
      const { publicKey, privateKey } = crypto.generateKeyPairSync('x25519');
      const spki = publicKey.export({ type: 'spki', format: 'der' });
      const raw = spki.subarray(spki.length - 32);
      fs.writeFileSync(out, privateKey.export({ type: 'pkcs8', format: 'pem' }));
      console.log(JSON.stringify({
        private_key: out,
        public_key: raw.toString('hex'),
      }, null, 2));
      break;
    }

    case 'encrypt': {
      const inFile = need(a, 'in');
      const blobOut = a['blob-out'] || `${inFile}.blob`;
      const keyOut = a['key-out'] || `${inFile}.key.json`;
      const plaintext = fs.readFileSync(inFile);
      const key = crypto.randomBytes(32);
      const nonce = crypto.randomBytes(12);
      const cipher = crypto.createCipheriv('aes-256-gcm', key, nonce);
      const ct = Buffer.concat([cipher.update(plaintext), cipher.final()]);
      const tag = cipher.getAuthTag();
      const blob = Buffer.concat([nonce, ct, tag]);
      const cid = sha256(blob);
      const commitment = sha256(key);
      fs.writeFileSync(blobOut, blob);
      fs.writeFileSync(keyOut, JSON.stringify({
        key: key.toString('hex'),
        commitment,
        cid,
        nonce: nonce.toString('hex'),
      }, null, 2));
      console.log(JSON.stringify({
        cid,
        commitment,
        blob: blobOut,
        key: keyOut,
        size: blob.length,
      }, null, 2));
      break;
    }

    case 'decrypt': {
      const blob = fs.readFileSync(need(a, 'in'));
      const keyJson = JSON.parse(fs.readFileSync(need(a, 'key'), 'utf8'));
      const key = Buffer.from(keyJson.key, 'hex');
      if (key.length !== 32) throw new Error('key debe ser de 32 bytes');
      const nonce = blob.subarray(0, 12);
      const tag = blob.subarray(blob.length - 16);
      const ct = blob.subarray(12, blob.length - 16);
      const d = crypto.createDecipheriv('aes-256-gcm', key, nonce);
      d.setAuthTag(tag);
      const pt = Buffer.concat([d.update(ct), d.final()]);
      fs.writeFileSync(need(a, 'out'), pt);
      console.log(JSON.stringify({ ok: true, out: a.out, bytes: pt.length }, null, 2));
      break;
    }

    case 'wrap': {
      const keyJson = JSON.parse(fs.readFileSync(need(a, 'key'), 'utf8'));
      const keyBuf = Buffer.from(keyJson.key, 'hex');
      const buyerRaw = Buffer.from(need(a, 'buyer-pub').replace(/^0x/, ''), 'hex');
      if (buyerRaw.length !== 32) throw new Error('buyer-pub debe ser de 32 bytes');

      const prefix = Buffer.from('302a300506032b656e032100', 'hex');
      const buyerPub = crypto.createPublicKey({
        key: Buffer.concat([prefix, buyerRaw]),
        format: 'der',
        type: 'spki',
      });

      const eph = crypto.generateKeyPairSync('x25519');
      const shared = crypto.diffieHellman({
        privateKey: eph.privateKey,
        publicKey: buyerPub,
      });
      const kek = Buffer.from(crypto.hkdfSync(
        'sha256', shared, Buffer.alloc(0), Buffer.from('stellar-storage-kek'), 32
      ));

      const nonce = crypto.randomBytes(12);
      const c = crypto.createCipheriv('aes-256-gcm', kek, nonce);
      const ct = Buffer.concat([c.update(keyBuf), c.final()]);
      const tag = c.getAuthTag();
      const ephSpki = eph.publicKey.export({ type: 'spki', format: 'der' });
      const len = Buffer.from([ephSpki.length >> 8, ephSpki.length & 0xff]);
      const pkg = Buffer.concat([len, ephSpki, nonce, ct, tag]);
      const out = need(a, 'out');
      fs.writeFileSync(out, pkg.toString('hex'));
      console.log(JSON.stringify({ wrapped_key: out, bytes: pkg.length }, null, 2));
      break;
    }

    case 'unwrap': {
      const pkg = Buffer.from(fs.readFileSync(need(a, 'wrapped'), 'utf8').trim(), 'hex');
      const spkiLen = pkg.readUInt16BE(0);
      const ephSpki = pkg.subarray(2, 2 + spkiLen);
      const nonce = pkg.subarray(2 + spkiLen, 2 + spkiLen + 12);
      const ct = pkg.subarray(2 + spkiLen + 12, pkg.length - 16);
      const tag = pkg.subarray(pkg.length - 16);

      const priv = crypto.createPrivateKey({
        key: fs.readFileSync(need(a, 'priv')),
        format: 'pem',
        type: 'pkcs8',
      });
      const ephPub = crypto.createPublicKey({
        key: ephSpki,
        format: 'der',
        type: 'spki',
      });
      const shared = crypto.diffieHellman({ privateKey: priv, publicKey: ephPub });
      const kek = Buffer.from(crypto.hkdfSync(
        'sha256', shared, Buffer.alloc(0), Buffer.from('stellar-storage-kek'), 32
      ));

      const d = crypto.createDecipheriv('aes-256-gcm', kek, nonce);
      d.setAuthTag(tag);
      const keyBuf = Buffer.concat([d.update(ct), d.final()]);
      const commitment = sha256(keyBuf);

      if (a.commitment && String(a.commitment).toLowerCase() !== commitment) {
        throw new Error('commitment mismatch: la clave liberada no coincide con la on-chain');
      }

      fs.writeFileSync(need(a, 'out'), JSON.stringify({
        key: keyBuf.toString('hex'),
        commitment,
      }, null, 2));

      console.log(JSON.stringify({
        key: a.out,
        commitment,
        verified: Boolean(a.commitment),
      }, null, 2));
      break;
    }

    case 'upload': {
      const blob = fs.readFileSync(need(a, 'blob'));
      const cid = (a.cid || sha256(blob)).toLowerCase();
      const seed = need(a, 'seed').replace(/\/$/, '');
      const timestamp = Date.now();
      const { address, signature } = signMessage(
        need(a, 'secret'),
        `ss-upload:${cid}:${timestamp}`
      );

      const res = await fetch(`${seed}/blob/${cid}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
          'X-Stellar-Address': address,
          'X-Stellar-Signature': signature,
          'X-Stellar-Timestamp': String(timestamp),
        },
        body: blob,
      });

      const body = await res.text();
      if (!res.ok) throw new Error(`upload HTTP ${res.status}: ${body}`);
      console.log(body);
      break;
    }

    case 'download': {
      const cid = need(a, 'cid').toLowerCase();
      const secret = need(a, 'secret');
      const out = need(a, 'out');
      const bases = [need(a, 'seed')]
        .concat(a.peers ? String(a.peers).split(',') : [])
        .filter(Boolean)
        .map((u) => u.replace(/\/$/, ''));

      const timestamp = Date.now();
      const { address, signature } = signMessage(
        secret,
        `ss-download:${cid}:${timestamp}`
      );

      let lastErr = null;
      for (const base of bases) {
        try {
          const res = await fetch(`${base}/blob/${cid}`, {
            headers: {
              'X-Stellar-Address': address,
              'X-Stellar-Signature': signature,
              'X-Stellar-Timestamp': String(timestamp),
            },
          });

          if (!res.ok) {
            lastErr = new Error(`${base}: HTTP ${res.status}`);
            continue;
          }

          const buf = Buffer.from(await res.arrayBuffer());
          fs.writeFileSync(out, buf);
          console.log(JSON.stringify({
            ok: true,
            from: base,
            out,
            bytes: buf.length,
          }, null, 2));
          return;
        } catch (e) {
          lastErr = e;
        }
      }

      throw lastErr || new Error('download failed');
    }

    case 'wrapped-key': {
      const s = sorobanFrom(a);
      const v = await s.getWrappedKey(need(a, 'cid'), need(a, 'buyer'));
      if (!v) throw new Error('la clave aún no fue liberada');
      if (a.out) {
        fs.writeFileSync(a.out, v);
        console.log(JSON.stringify({ out: a.out }, null, 2));
      } else {
        console.log(v);
      }
      break;
    }

    case 'buyer-pubkey': {
      const s = sorobanFrom(a);
      const v = await s.getBuyerPubkey(need(a, 'cid'), need(a, 'buyer'));
      if (!v) throw new Error('no existe request_access para ese buyer');
      console.log(v);
      break;
    }

    case 'commitment': {
      const s = sorobanFrom(a);
      const v = await s.getKeyCommitment(need(a, 'cid'));
      if (!v) throw new Error('asset no encontrado');
      console.log(v);
      break;
    }

    case 'access': {
      const s = sorobanFrom(a);
      const v = await s.getAccessStatus(need(a, 'cid'), need(a, 'buyer'));
      const labels = ['Escrowed', 'Released', 'Refunded', 'NotFound'];
      console.log(JSON.stringify({ status: v, label: labels[v] || 'Unknown' }, null, 2));
      break;
    }

    case 'announce': {
      const WebSocket = require('ws');
      const ws = new WebSocket(need(a, 'seed'));
      ws.on('open', () => {
        ws.send(JSON.stringify({
          type: 'announce',
          cid: need(a, 'cid'),
          url: need(a, 'url'),
        }));
        console.log('peer anunciado. Mantén este proceso vivo.');
      });
      ws.on('message', (d) => console.log(d.toString()));
      ws.on('close', () => process.exit(0));
      break;
    }

    case 'peers': {
      const WebSocket = require('ws');
      const ws = new WebSocket(need(a, 'seed'));
      ws.on('open', () => {
        ws.send(JSON.stringify({ type: 'want', cid: need(a, 'cid') }));
      });
      ws.on('message', (d) => {
        console.log(d.toString());
        ws.close();
      });
      break;
    }

    default:
      usage();
      process.exit(1);
  }
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
