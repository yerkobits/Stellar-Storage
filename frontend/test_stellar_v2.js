import * as StellarSdk from '@stellar/stellar-sdk';

const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');

async function testConnection() {
  try {
    // 1. Probar conectividad básica con Horizon
    const root = await server.root();
    console.log('✅ Conexión exitosa a Horizon Testnet (Versión:', root.version, ')');

    // 2. Generar una cuenta temporal para pruebas
    const pair = StellarSdk.Keypair.random();
    console.log('\n--- Nueva cuenta de prueba (SOLO PARA DESARROLLO) ---');
    console.log('Public Key:', pair.publicKey());
    console.log('Secret Key:', pair.secret());
    console.log('\nPara probar esta cuenta, fondeala en el Friendbot:');
    console.log('https://friendbot.stellar.org/?addr=' + pair.publicKey());
    console.log('----------------------------------------------------');
  } catch (err) {
    console.error('❌ Error de conexión:', err.message);
  }
}

testConnection();
