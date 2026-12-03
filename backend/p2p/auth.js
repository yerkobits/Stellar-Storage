'use strict';

const { Keypair } = require('@stellar/stellar-sdk');

const MAX_SKEW_MS = 5 * 60 * 1000;

function verifySignedMessage(address, message, signatureHex, timestamp) {
  if (!address || !signatureHex || timestamp === undefined || timestamp === null) {
    return false;
  }
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > MAX_SKEW_MS) {
    return false;
  }
  try {
    const kp = Keypair.fromPublicKey(address);
    return kp.verify(
      Buffer.from(message, 'utf8'),
      Buffer.from(signatureHex, 'hex')
    );
  } catch {
    return false;
  }
}

function signMessage(secret, message) {
  const kp = Keypair.fromSecret(secret);
  const sigUint8 = kp.sign(Buffer.from(message, 'utf8'));
  return {
    address: kp.publicKey(),
    signature: Buffer.from(sigUint8).toString('hex'),
  };
}

module.exports = { verifySignedMessage, signMessage };
