const StellarSdk = require('@stellar/stellar-sdk');

const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');

// Dirección configurada con tu identidad de testnet
const DESTINATION_WALLET = 'GCDVUUUGZPV454HQBNBHCCOOM7BR2WPPURGRIVLZNGJGJV2G7VJNOJMV';

async function verifyTransaction(transactionHash, expectedAmount, assetCode = 'native') {
    try {
        const tx = await server.transactions().transaction(transactionHash).call();

        if (!tx.successful) return { valid: false, message: "La transacción falló." };

        const operations = await server.operations().forTransaction(transactionHash).call();

        const payment = operations.records.find(op =>
            op.type === 'payment' &&
            op.to === DESTINATION_WALLET &&
            (assetCode === 'native' ? op.asset_type === 'native' : op.asset_code === assetCode)
        );

        if (!payment) return { valid: false, message: "No se encontró pago a tu cuenta con el activo correcto." };
        if (parseFloat(payment.amount) < parseFloat(expectedAmount)) return { valid: false, message: "Monto insuficiente." };

        return { valid: true, message: "Transacción confirmada." };

    } catch (error) {
        return { valid: false, message: "Error al conectar con Horizon." };
    }
}

module.exports = { verifyTransaction };
