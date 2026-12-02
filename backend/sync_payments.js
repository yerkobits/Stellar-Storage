import * as StellarSdk from '@stellar/stellar-sdk';
import fs from 'fs';
import path from 'path';

const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
const accountId = 'GD5OKGOLHJVBYIRJAYWRNMJPRS5ZF5YZMBRNQYHVM6EE7WXLF3A6MIGF';
const targetTx = '76715c0459aee895cb19f6442e857cfa913fd17abe401ad533bfd1a5c0235468';

async function syncAndRelease() {
  console.log("🔍 Escaneando historial de pagos para:", targetTx);
  
  try {
    // Obtenemos los últimos pagos de la cuenta
    const payments = await server.payments().forAccount(accountId).order('desc').limit(50).call();
    const record = payments.records.find(p => p.transaction_hash === targetTx);

    if (record) {
      console.log("✅ ¡Transacción encontrada en el historial!");
      const keyDir = './released_keys';
      if (!fs.existsSync(keyDir)) fs.mkdirSync(keyDir);
      
      const filePath = path.join(keyDir, `${targetTx}.key`);
      
      if (!fs.existsSync(filePath)) {
        const mockKey = `SUPER_SECRET_KEY_${Math.random().toString(36).substring(7)}`;
        fs.writeFileSync(filePath, mockKey);
        console.log(`🔑 Clave liberada exitosamente en: ${filePath}`);
        console.log(`Contenido: ${mockKey}`);
      } else {
        console.log("ℹ️ El archivo de clave ya existe.");
      }
    } else {
      console.log("❌ No se encontró la transacción en los últimos 50 pagos.");
    }
  } catch (err) {
    console.error("❌ Error consultando Horizon:", err);
  }
}

syncAndRelease();
