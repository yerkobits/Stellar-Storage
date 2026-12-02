import * as StellarSdk from '@stellar/stellar-sdk';
import fs from 'fs';
import path from 'path';

const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
const accountId = 'GD5OKGOLHJVBYIRJAYWRNMJPRS5ZF5YZMBRNQYHVM6EE7WXLF3A6MIGF'; // Nuestra cuenta de destino

console.log(`📡 Escuchando pagos entrantes para: ${accountId} ...`);

// Función que simula la liberación de la clave
function releaseKeyForTransaction(txHash) {
  const keyDir = './released_keys';
  if (!fs.existsSync(keyDir)) fs.mkdirSync(keyDir);
  
  const mockKey = `SUPER_SECRET_KEY_${Math.random().toString(36).substring(7)}`;
  const filePath = path.join(keyDir, `${txHash}.key`);
  
  fs.writeFileSync(filePath, mockKey);
  console.log(`\n🔑 [SIMULACIÓN] Clave liberada correctamente en: ${filePath}`);
  console.log(`Contenido de la clave: ${mockKey}`);
}

server.payments()
  .forAccount(accountId)
  .cursor('now')
  .stream({
    onmessage: (payment) => {
      if (payment.to === accountId) {
        console.log('\n--- 💸 ¡Nuevo Pago Detectado! ---');
        console.log(`De: ${payment.from}`);
        console.log(`Monto: ${payment.amount} XLM`);
        console.log(`ID Transacción: ${payment.transaction_hash}`);
        
        // Ejecutamos la simulación
        releaseKeyForTransaction(payment.transaction_hash);
      }
    },
    onerror: (err) => {
      console.error('❌ Error en el stream:', err);
    }
  });
