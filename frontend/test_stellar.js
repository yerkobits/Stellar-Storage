import * as StellarSdk from '@stellar/stellar-sdk';

const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');

async function testConnection() {
  try {
    // Usamos una cuenta pública de testnet conocida para verificar la conexión
    const account = await server.loadAccount('GDCH256B7JELR52W4K27M3F4P5W6Y3L2N4K4K4K4K4K4K4K4K4K4K');
    console.log('✅ Conexión exitosa a Horizon Testnet.');
    console.log('Balance nativo:', account.balances.find(b => b.asset_type === 'native').balance, 'XLM');
  } catch (err) {
    console.error('❌ Error de conexión:', err.message);
  }
}

testConnection();
