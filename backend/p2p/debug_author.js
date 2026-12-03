const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const { Keypair } = require('@stellar/stellar-sdk');
const { makeSoroban } = require('./soroban');
const { signMessage, verifySignedMessage } = require('./auth');

async function main() {
  const secret = process.env.SIMULATION_SECRET;
  if (!secret) {
    console.error("ERROR: SIMULATION_SECRET no está en .env");
    return;
  }
  const kp = Keypair.fromSecret(secret);
  console.log("1. PublicKey derivada de SIMULATION_SECRET:", kp.publicKey());

  const soroban = makeSoroban({
    rpcUrl: process.env.SOROBAN_RPC_URL,
    networkPassphrase: process.env.NETWORK_PASSPHRASE,
    contractId: process.env.CONTRACT_ID,
    simulationSecret: secret,
  });

  const cid = "6107a0b2ee17c6c2651da48065104f191abf9c9a39bdbc44dbea39326b5279ac";
  try {
    console.log("2. Consultando autor on-chain para CID:", cid);
    const author = await soroban.getAssetAuthor(cid);
    console.log("Autor registrado on-chain:", author);
    if (author === kp.publicKey()) {
      console.log("¡Coinciden! La clave secreta corresponde al autor.");
    } else {
      console.log("¡DISCREPANCIA! El autor on-chain NO coincide con la clave del .env.");
    }
  } catch (e) {
    console.error("Error consultando Soroban:", e.message);
  }

  console.log("3. Probando firma y verificación local...");
  const timestamp = Date.now();
  const message = `ss-upload:${cid}:${timestamp}`;
  const { address, signature } = signMessage(secret, message);
  const ok = verifySignedMessage(address, message, signature, timestamp);
  console.log("¿Firma verificada correctamente localmente?:", ok);
}

main();
