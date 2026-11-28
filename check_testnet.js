const { SorobanRpc } = require('@stellar/stellar-sdk');
const server = new SorobanRpc.Server('https://soroban-testnet.stellar.org');

async function check() {
    try {
        const health = await server.getHealth();
        console.log('Conexión exitosa a Soroban Testnet:', health);
    } catch (err) {
        console.error('Error conectando a Soroban Testnet:', err.message);
    }
}
check();
