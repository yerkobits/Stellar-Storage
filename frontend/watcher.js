import * as StellarSdk from '@stellar/stellar-sdk';

const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
const accountId = 'GD5OKGOLHJVBYIRJAYWRNMJPRS5ZF5YZMBRNQYHVM6EE7WXLF3A6MIGF'; // Nuestra cuenta de prueba

console.log(`📡 Escuchando pagos entrantes para: ${accountId} ...`);

// Creamos un stream para monitorear las transacciones de pago de esta cuenta
server.payments()
  .forAccount(accountId)
  .cursor('now')
  .stream({
    onmessage: (payment) => {
      // Filtramos para solo capturar pagos RECIBIDOS (to)
      if (payment.to === accountId) {
        console.log('\n--- 💸 ¡Nuevo Pago Detectado! ---');
        console.log(`De: ${payment.from}`);
        console.log(`Monto: ${payment.amount} XLM`);
        console.log(`ID Transacción: ${payment.transaction_hash}`);
        console.log('✅ Disparando lógica de liberación de clave...');
        // AQUÍ ES DONDE SE CONECTARÁ LA LÓGICA DE DESCIFRADO
      }
    },
    onerror: (err) => {
      console.error('❌ Error en el stream:', err);
    }
  });
