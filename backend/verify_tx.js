import * as StellarSdk from '@stellar/stellar-sdk';

const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');

async function check(hash) {
    console.log(`🔍 Verificando hash: ${hash}\n`);
    try {
        const tx = await server.transactions().transaction(hash).call();
        console.log(`✅ Transacción encontrada.`);
        console.log(`   - ¿Exitosa?: ${tx.successful}`);
        console.log(`   - Creado en: ${tx.created_at}`);

        const ops = await server.operations().forTransaction(hash).call();
        const payments = ops.records.filter(op => op.type === 'payment');

        console.log(`\n💰 Operaciones de pago: ${payments.length}`);
        payments.forEach((p, i) => {
            const asset = p.asset_type === 'native' ? 'XLM' : p.asset_code;
            console.log(`   ${i + 1}) De: ${p.from} | A: ${p.to} | Monto: ${p.amount} ${asset}`);
        });

    } catch (e) {
        console.error(`❌ Error: ${e.message}`);
    }
}

const hash = process.argv[2];
if (!hash) {
    console.log("Uso: node verify_tx.js <hash>");
} else {
    check(hash);
}
