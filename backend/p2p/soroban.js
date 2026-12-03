'use strict';

const sdk = require('@stellar/stellar-sdk');
const {
  Contract,
  TransactionBuilder,
  Networks,
  BASE_FEE,
  Account,
  Keypair,
  xdr,
  Address,
  scValToNative,
} = sdk;

const SorobanServer = sdk.SorobanRpc?.Server || sdk.rpc?.Server;

if (!SorobanServer) {
  throw new Error('No se pudo encontrar SorobanRpc.Server ni rpc.Server en @stellar/stellar-sdk');
}

function bytesN32(hex) {
  const buf = Buffer.from(String(hex).replace(/^0x/, ''), 'hex');
  if (buf.length !== 32) {
    throw new Error(`expected 32 bytes, got ${buf.length}`);
  }
  return xdr.ScVal.scvBytes(buf);
}

function addressScVal(addr) {
  return new Address(addr).toScVal();
}

function makeSoroban({ rpcUrl, networkPassphrase, contractId, simulationSecret }) {
  const server = new SorobanServer(rpcUrl, {
    allowHttp: rpcUrl.startsWith('http://'),
  });

  const contract = new Contract(contractId);
  const sourceKp = simulationSecret ? Keypair.fromSecret(simulationSecret) : Keypair.random();

  async function simulate(operation) {
    const account = new Account(sourceKp.publicKey(), '0');
    const tx = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase,
    })
      .addOperation(operation)
      .setTimeout(30)
      .build();

    const sim = await server.simulateTransaction(tx);
    if (sim.error) {
      throw new Error(String(sim.error));
    }
    if (!sim.result || !sim.result.retval) {
      throw new Error('simulation returned no result');
    }
    return scValToNative(sim.result.retval);
  }

  return {
    async canDownload(assetHashHex, buyer) {
      const v = await simulate(
        contract.call('can_download', bytesN32(assetHashHex), addressScVal(buyer))
      );
      return Boolean(v);
    },

    async getAssetAuthor(assetHashHex) {
      const v = await simulate(
        contract.call('get_asset_author', bytesN32(assetHashHex))
      );
      return v || null;
    },

    async getKeyCommitment(assetHashHex) {
      const v = await simulate(
        contract.call('get_key_commitment', bytesN32(assetHashHex))
      );
      return v ? Buffer.from(v).toString('hex') : null;
    },

    async getBuyerPubkey(assetHashHex, buyer) {
      const v = await simulate(
        contract.call('get_buyer_pubkey', bytesN32(assetHashHex), addressScVal(buyer))
      );
      return v ? Buffer.from(v).toString('hex') : null;
    },

    async getWrappedKey(assetHashHex, buyer) {
      const v = await simulate(
        contract.call('get_wrapped_key', bytesN32(assetHashHex), addressScVal(buyer))
      );
      return v ? Buffer.from(v).toString('hex') : null;
    },

    async getAccessStatus(assetHashHex, buyer) {
      const v = await simulate(
        contract.call('get_access_status', bytesN32(assetHashHex), addressScVal(buyer))
      );
      return Number(v);
    },
  };
}

module.exports = { makeSoroban };
