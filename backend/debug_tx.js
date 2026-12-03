import * as StellarSdk from 'stellar-sdk';

const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
const TARGET_TX = process.argv[2];

if (!TARGET_TX) {
    console.log("Uso: node debug_tx.js <hash>");
    process.exit(1);
}

async function debug() {
    try {
        console.log(`🔍 Analizando TX: ${TARGET_TX}`);
        const ops = await server.operations().forTransaction(TARGET_TX).call();
        
        ops.records.forEach((op, i) => {
            if (op.type === 'payment') {
                console.log(`\n--- Operación ${i + 1} ---`);
                console.log(`Tipo: ${op.type}`);
                console.log(`De: ${op.from}`);
                console.log(`A: ${op.to}`);
                console.log(`Monto: ${op.amount}`);
                console.log(`Activo: ${op.asset_type === 'native' ? 'XLM' : op.asset_code}`);
            }
        });
    } catch (e) {
        console.error("❌ Error al consultar:", e.message);
    }
}
debug();
