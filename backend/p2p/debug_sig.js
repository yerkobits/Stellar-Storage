'use strict';

const { Keypair } = require('@stellar/stellar-sdk');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const { signMessage, verifySignedMessage } = require('./auth');

console.log("=== DIAGNÓSTICO DE FIRMA ===");
console.log("Fecha/Hora actual del sistema:", new Date().toISOString(), Date.now());

const secret = process.env.STELLAR_SECRET;
if (!secret) {
  console.error("ERROR: STELLAR_SECRET no está definido en .env");
  process.exit(1);
}

const kp = Keypair.fromSecret(secret);
console.log("PublicKey derivada de STELLAR_SECRET:", kp.publicKey());

const timestamp = Date.now();
const message = "ss-upload:6107a0b2ee17c6c2651da48065104f191abf9c9a39bdbc44dbea39326b5279ac:" + timestamp;
const { address, signature } = signMessage(secret, message);

console.log("Address firmada:", address);
console.log("Timestamp:", timestamp);
console.log("Firma generada (hex):", signature);

const isValid = verifySignedMessage(address, message, signature, timestamp);
console.log("¿Verificación local exitosa?:", isValid);

const ts = Number(timestamp);
console.log("Time skew (ms):", Math.abs(Date.now() - ts));
