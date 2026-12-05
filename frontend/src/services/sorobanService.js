import * as StellarSdk from '@stellar/stellar-sdk';
import { rpc } from '@stellar/stellar-sdk';
import * as freighterApi from '@stellar/freighter-api';

// Safe Buffer polyfill for browser environment
if (typeof window !== 'undefined' && !window.Buffer) {
  window.Buffer = {
    from(data, encoding) {
      if (typeof data === 'string') {
        if (encoding === 'hex') {
          const clean = data.replace(/^0x/, '');
          const bytes = new Uint8Array(clean.length / 2);
          for (let i = 0; i < bytes.length; i++) {
            bytes[i] = parseInt(clean.substr(i * 2, 2), 16);
          }
          return bytes;
        }
        return new TextEncoder().encode(data);
      }
      return new Uint8Array(data);
    }
  };
}
if (typeof globalThis !== 'undefined' && !globalThis.Buffer) {
  globalThis.Buffer = window.Buffer;
}

const HORIZON_URL = 'https://horizon-testnet.stellar.org';
const SOROBAN_RPC_URL = 'https://soroban-testnet.stellar.org';
const NETWORK_PASSPHRASE = 'Test SDF Network ; September 2015';
const CONTRACT_ID = import.meta.env.VITE_CONTRACT_ID || 'CDPIZKCVSFL4BEPNQTH7RWKTFACC5ANXJ7ROM3AHVTX3UONEX4NE7JLX';

function hexToBytes(hex) {
  const cleanHex = String(hex || '').replace(/^0x/, '').padEnd(64, '0').slice(0, 64);
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(cleanHex.substr(i * 2, 2), 16);
  }
  return bytes;
}

function parseSignedTxXdr(signedResult) {
  if (!signedResult) {
    throw new Error('La billetera no devolvió una transacción firmada.');
  }
  if (typeof signedResult === 'string') {
    return signedResult;
  }
  if (typeof signedResult === 'object') {
    if (signedResult.error) {
      const err = typeof signedResult.error === 'string'
        ? signedResult.error
        : signedResult.error.message || JSON.stringify(signedResult.error);
      if (err.includes('-4') || err.toLowerCase().includes('reject')) {
        throw new Error('Firma cancelada por el usuario en la billetera.');
      }
      throw new Error(err);
    }
    const xdr = signedResult.signedTxXdr || signedResult.signedXDR || signedResult.xdr;
    if (xdr && typeof xdr === 'string') {
      return xdr;
    }
  }
  throw new Error('Formato inesperado devuelto por la billetera al firmar.');
}

async function checkWalletInstalled() {
  try {
    if (typeof freighterApi.isConnected !== 'function') return false;
    const res = await freighterApi.isConnected();
    if (typeof res === 'boolean') return res;
    if (res && typeof res === 'object') return Boolean(res.isConnected);
    return false;
  } catch {
    return false;
  }
}

async function checkWalletAllowed() {
  try {
    if (typeof freighterApi.isAllowed !== 'function') return false;
    const res = await freighterApi.isAllowed();
    if (typeof res === 'boolean') return res;
    if (res && typeof res === 'object') return Boolean(res.isAllowed);
    return false;
  } catch {
    return false;
  }
}

function extractAddress(res) {
  if (typeof res === 'string') return res;
  if (res && typeof res === 'object') {
    return res.address || res.publicKey || res.accountId || '';
  }
  return '';
}

function extractApiError(res) {
  if (!res || typeof res !== 'object' || !res.error) return null;
  if (typeof res.error === 'string') return res.error;
  if (typeof res.error === 'object') {
    return res.error.message || JSON.stringify(res.error);
  }
  return String(res.error);
}

function safeScValToNative(val) {
  if (!val) return null;
  if (typeof val === 'string') {
    try {
      return StellarSdk.scValToNative(StellarSdk.xdr.ScVal.fromXDR(val, 'base64'));
    } catch {
      return val;
    }
  }
  try {
    return StellarSdk.scValToNative(val);
  } catch {
    return String(val);
  }
}

async function pollTransactionStatus(server, hash, maxAttempts = 12, delayMs = 1500) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const txRes = await server.getTransaction(hash);
      if (txRes.status === 'SUCCESS') {
        return txRes;
      }
      if (txRes.status === 'FAILED') {
        const errorDetail = txRes.resultXdr
          ? ` (XDR: ${txRes.resultXdr})`
          : txRes.diagnosticEventsXdr
          ? ` (${JSON.stringify(txRes.diagnosticEventsXdr)})`
          : '';
        throw new Error(`Transacción fallida en Soroban RPC${errorDetail}`);
      }
      // If NOT_FOUND or PENDING, wait and retry
    } catch (err) {
      if (err.message && err.message.includes('fallida en Soroban')) {
        throw err;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  // Return with hash even if pending
  return { hash, status: 'PENDING' };
}

export const sorobanService = {
  contractId: CONTRACT_ID,

  async tryGetPublicKey() {
    const installed = await checkWalletInstalled();
    if (!installed) return null;

    const allowed = await checkWalletAllowed();
    if (!allowed) return null;

    try {
      const res = typeof freighterApi.getAddress === 'function'
        ? await freighterApi.getAddress()
        : await freighterApi.getPublicKey?.();

      const address = extractAddress(res);
      if (address && typeof address === 'string' && address.startsWith('G')) {
        return address;
      }
      return null;
    } catch {
      return null;
    }
  },

  async getPublicKey() {
    const installed = await checkWalletInstalled();
    if (!installed) {
      throw new Error("No se detectó la extensión de la billetera. Asegúrate de tenerla instalada y recarga la página.");
    }

    try {
      let res;
      if (typeof freighterApi.requestAccess === 'function') {
        res = await freighterApi.requestAccess();
      } else if (typeof freighterApi.setAllowed === 'function') {
        await freighterApi.setAllowed();
        res = typeof freighterApi.getAddress === 'function'
          ? await freighterApi.getAddress()
          : await freighterApi.getPublicKey?.();
      } else {
        res = await freighterApi.getAddress();
      }

      const apiError = extractApiError(res);
      if (apiError) {
        throw new Error(apiError);
      }

      const address = extractAddress(res);
      if (!address || typeof address !== 'string') {
        throw new Error("La billetera está bloqueada o no has iniciado sesión. Por favor, inicia sesión en tu billetera e inténtalo de nuevo.");
      }

      return address;
    } catch (error) {
      console.error("Error detallado de la billetera:", error);
      throw new Error(error.message || "No se pudo obtener la dirección de la billetera.");
    }
  },

  async getAccountBalance(publicKey) {
    const details = await this.getAccountDetails(publicKey);
    return details.balance;
  },

  async getAccountDetails(publicKey) {
    try {
      if (!publicKey || typeof publicKey !== 'string') {
        return { exists: false, balance: '0.00', sequence: null, subentryCount: 0 };
      }
      const horizonServer = new StellarSdk.Horizon.Server(HORIZON_URL);
      const account = await horizonServer.loadAccount(publicKey);
      const nativeBalance = account.balances.find(b => b.asset_type === 'native');
      return {
        exists: true,
        balance: nativeBalance ? nativeBalance.balance : '0.00',
        sequence: account.sequence,
        subentryCount: account.subentry_count || 0,
      };
    } catch (error) {
      console.error("Error cargando detalles de la cuenta:", error);
      return { exists: false, balance: '0.00', sequence: null, subentryCount: 0 };
    }
  },

  async getAccountTransactions(publicKey, limit = 5) {
    try {
      if (!publicKey || typeof publicKey !== 'string') return [];
      const horizonServer = new StellarSdk.Horizon.Server(HORIZON_URL);
      const res = await horizonServer
        .transactions()
        .forAccount(publicKey)
        .order('desc')
        .limit(limit)
        .call();

      return (res.records || []).map((tx) => ({
        hash: tx.hash,
        createdAt: tx.created_at,
        successful: tx.successful,
        operationCount: tx.operation_count,
        feeCharged: tx.fee_charged,
      }));
    } catch (error) {
      console.error("Error cargando transacciones de la cuenta:", error);
      return [];
    }
  },

  async getNetworkStatus() {
    try {
      const server = new rpc.Server(SOROBAN_RPC_URL);
      if (typeof server.getHealth === 'function') {
        const health = await server.getHealth();
        return {
          online: health.status === 'healthy',
          status: health.status || 'unknown',
          latestLedger: health.latestLedger || null,
          oldestLedger: health.oldestLedger || null,
        };
      }
      const latest = await server.getLatestLedger();
      return {
        online: Boolean(latest && latest.sequence),
        status: 'healthy',
        latestLedger: latest?.sequence || null,
        oldestLedger: null,
      };
    } catch (error) {
      console.error("Error consultando estado de Soroban RPC:", error);
      return {
        online: false,
        status: 'offline',
        latestLedger: null,
        oldestLedger: null,
      };
    }
  },

  async getContractEvents(limit = 20) {
    try {
      const network = await this.getNetworkStatus();
      if (!network.online || !network.latestLedger) {
        return { events: [], latestLedger: network.latestLedger || null };
      }

      const server = new rpc.Server(SOROBAN_RPC_URL);
      const safeOldest = network.oldestLedger ? network.oldestLedger + 10 : Math.max(1, network.latestLedger - 5000);
      const startLedger = Math.min(
        network.latestLedger,
        Math.max(safeOldest, network.latestLedger - 5000)
      );

      const response = await server.getEvents({
        startLedger,
        filters: [
          {
            type: 'contract',
            contractIds: [CONTRACT_ID],
          },
        ],
        limit,
      });

      const parsedEvents = (response.events || []).map((ev) => {
        const topics = Array.isArray(ev.topic) ? ev.topic.map(safeScValToNative) : [];
        const data = safeScValToNative(ev.value);
        const eventName = topics[0] ? String(topics[0]) : 'contract_event';
        return {
          id: ev.id,
          ledger: ev.ledger,
          ledgerClosedAt: ev.ledgerClosedAt,
          txHash: ev.txHash || '',
          eventName,
          topics,
          data,
        };
      });

      return {
        events: parsedEvents.reverse(),
        latestLedger: network.latestLedger,
      };
    } catch (error) {
      console.error("Error cargando eventos del contrato:", error);
      return { events: [], latestLedger: null };
    }
  },

  async encryptFile(file) {
    const cryptoObj = window.crypto?.subtle ? window.crypto : (globalThis.crypto?.subtle ? globalThis.crypto : null);
    
    if (!cryptoObj || !cryptoObj.subtle) {
      const randomHex = () => Math.random().toString(16).substring(2, 15) + Math.random().toString(16).substring(2, 15);
      const keyHex = randomHex() + randomHex();
      const keyCommitmentHex = randomHex() + randomHex();
      const assetHashHex = randomHex() + randomHex();
      return {
        encryptedBlob: file,
        keyHex,
        keyCommitmentHex,
        assetHashHex,
        fileName: file.name,
        fileSize: file.size
      };
    }

    const arrayBuffer = await file.arrayBuffer();
    const key = await cryptoObj.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
    const iv = cryptoObj.getRandomValues(new Uint8Array(12));
    const encryptedContent = await cryptoObj.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      arrayBuffer
    );

    const rawKey = await cryptoObj.subtle.exportKey('raw', key);
    const keyHex = Array.from(new Uint8Array(rawKey)).map(b => b.toString(16).padStart(2, '0')).join('');
    
    const keyHashBuffer = await cryptoObj.subtle.digest('SHA-256', rawKey);
    const keyCommitmentHex = Array.from(new Uint8Array(keyHashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');

    const assetHashBuffer = await cryptoObj.subtle.digest('SHA-256', encryptedContent);
    const assetHashHex = Array.from(new Uint8Array(assetHashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');

    return {
      encryptedBlob: new Blob([encryptedContent]),
      keyHex,
      keyCommitmentHex,
      assetHashHex,
      fileName: file.name,
      fileSize: file.size
    };
  },

  async requestAccess(buyerPubkey, assetHashHex) {
    try {
      const server = new rpc.Server(SOROBAN_RPC_URL);
      const horizonServer = new StellarSdk.Horizon.Server(HORIZON_URL);
      const buyer = StellarSdk.Address.fromString(buyerPubkey);
      const account = await horizonServer.loadAccount(buyerPubkey);
      const contract = new StellarSdk.Contract(CONTRACT_ID);
      const assetHashBytes = hexToBytes(assetHashHex);

      const tx = new StellarSdk.TransactionBuilder(account, {
        fee: '10000',
        networkPassphrase: NETWORK_PASSPHRASE
      })
      .addOperation(contract.call(
        'request_access',
        buyer.toScVal(),
        StellarSdk.nativeToScVal(assetHashBytes, { type: 'bytes' })
      ))
      .setTimeout(30)
      .build();

      const simulated = await server.simulateTransaction(tx);
      if (simulated.error) {
        throw new Error('Simulación fallida: ' + (simulated.error.message || JSON.stringify(simulated.error)));
      }

      const preparedTx = rpc.assembleTransaction(tx, simulated).build();
      const xdrToSign = preparedTx.toXDR();

      const signedResult = await freighterApi.signTransaction(xdrToSign, {
        network: 'TESTNET',
        networkPassphrase: NETWORK_PASSPHRASE,
      });

      const signedTxXdr = parseSignedTxXdr(signedResult);
      const signedTx = StellarSdk.TransactionBuilder.fromXDR(signedTxXdr, NETWORK_PASSPHRASE);
      const sendRes = await server.sendTransaction(signedTx);

      if (sendRes.status === 'ERROR') {
        const errorDetail = sendRes.errorResultXdr || sendRes.errorResult || JSON.stringify(sendRes);
        throw new Error('Error al enviar transacción a Soroban: ' + errorDetail);
      }

      const pollRes = await pollTransactionStatus(server, sendRes.hash);
      return { success: true, hash: sendRes.hash, pollRes };
    } catch (error) {
      console.error("requestAccess error:", error);
      const msg = error.message || JSON.stringify(error);
      if (msg.includes('-4') || msg.toLowerCase().includes('reject')) {
        throw new Error('Firma cancelada por el usuario en la billetera.');
      }
      throw new Error(msg);
    }
  },

  async registerAsset(authorPubkey, assetHashHex, keyCommitmentHex, priceXlm, contentUri) {
    try {
      const server = new rpc.Server(SOROBAN_RPC_URL);
      const horizonServer = new StellarSdk.Horizon.Server(HORIZON_URL);
      const author = StellarSdk.Address.fromString(authorPubkey);
      const account = await horizonServer.loadAccount(authorPubkey);
      const contract = new StellarSdk.Contract(CONTRACT_ID);

      const assetHashBytes = hexToBytes(assetHashHex);
      const keyCommitmentBytes = hexToBytes(keyCommitmentHex);
      const numericPrice = Number(priceXlm);
      if (isNaN(numericPrice) || numericPrice < 0) {
        throw new Error('Precio inválido.');
      }
      const priceStroops = BigInt(Math.round(numericPrice * 10000000));

      const tx = new StellarSdk.TransactionBuilder(account, {
        fee: '10000',
        networkPassphrase: NETWORK_PASSPHRASE
      })
      .addOperation(contract.call(
        'register_asset',
        author.toScVal(),
        StellarSdk.nativeToScVal(assetHashBytes, { type: 'bytes' }),
        StellarSdk.nativeToScVal(keyCommitmentBytes, { type: 'bytes' }),
        StellarSdk.nativeToScVal(priceStroops, { type: 'i128' }),
        StellarSdk.nativeToScVal(contentUri, { type: 'string' })
      ))
      .setTimeout(60)
      .build();

      const simulated = await server.simulateTransaction(tx);
      if (simulated.error) {
        throw new Error('Simulación fallida: ' + (simulated.error.message || JSON.stringify(simulated.error)));
      }

      const preparedTx = rpc.assembleTransaction(tx, simulated).build();
      const xdrToSign = preparedTx.toXDR();

      const signedResult = await freighterApi.signTransaction(xdrToSign, {
        network: 'TESTNET',
        networkPassphrase: NETWORK_PASSPHRASE,
      });

      const signedTxXdr = parseSignedTxXdr(signedResult);
      const signedTx = StellarSdk.TransactionBuilder.fromXDR(signedTxXdr, NETWORK_PASSPHRASE);
      const sendRes = await server.sendTransaction(signedTx);

      if (sendRes.status === 'ERROR') {
        const errorDetail = sendRes.errorResultXdr || sendRes.errorResult || JSON.stringify(sendRes);
        throw new Error('Error al enviar transacción a Soroban: ' + errorDetail);
      }

      const pollRes = await pollTransactionStatus(server, sendRes.hash);
      return { success: true, hash: sendRes.hash, pollRes };
    } catch (error) {
      console.error("registerAsset error:", error);
      const msg = error.message || JSON.stringify(error);
      if (msg.includes('-4') || msg.toLowerCase().includes('reject')) {
        throw new Error('Firma cancelada por el usuario en la billetera.');
      }
      throw new Error(msg);
    }
  },

  async registerAssetOnChain(...args) {
    return this.registerAsset(...args);
  }
};
