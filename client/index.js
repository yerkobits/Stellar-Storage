// client/index.js — Stellar_Storage CLI (AES-256-GCM + X25519 Key Release)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const {
    generateX25519Keypair,
    encryptPayload,
    wrapKeyForBuyer,
    unwrapKey,
    decryptPayload,
} = require('./crypto');
const { SorobanRpc, Contract, Keypair, TransactionBuilder, Networks, xdr } = require('@stellar/stellar-sdk');

const args = process.argv.slice(2);
const command = args[0];

// Configuraciones desde .env
const SOROBAN_RPC = process.env.SOROBAN_RPC || 'https://soroban-testnet.stellar.org';
const DEFAULT_CONTRACT_ID = process.env.CONTRACT_ID;
const DEFAULT_SECRET_KEY = process.env.STELLAR_SECRET_KEY;

// Helper para convertir hex a bytes para Soroban (ScVal BytesN<32>)
const hexToScBytes = (hex) => xdr.ScVal.scvBytes(Buffer.from(hex, 'hex'));

function printHelp() {
    console.log('=== Stellar_Storage CLI ===');
    console.log('Comandos: keygen, encrypt, wrap-key, decrypt, register-asset');
}

async function main() {
    if (command === 'keygen') {
        // ... (sin cambios)
    } else if (command === 'encrypt') {
        // ... (sin cambios)
    } else if (command === 'wrap-key') {
        // ... (sin cambios)
    } else if (command === 'decrypt') {
        // ... (sin cambios)
    } else if (command === 'register-asset') {
        const [,, manifestPath, contractId, secretKey] = args;
        
        // Uso de argumentos si se pasan, si no, toma de .env
        const finalContractId = contractId || DEFAULT_CONTRACT_ID;
        const finalSecretKey = secretKey || DEFAULT_SECRET_KEY;

        if (!manifestPath || !fs.existsSync(manifestPath) || !finalContractId || !finalSecretKey) {
            console.error('Uso: node client/index.js register-asset <manifest.json> [contract_id] [secret_key]');
            console.error('Asegúrate de configurar CONTRACT_ID y STELLAR_SECRET_KEY en el archivo .env');
            process.exit(1);
        }

        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        const server = new SorobanRpc.Server(SOROBAN_RPC);
        const kp = Keypair.fromSecret(finalSecretKey);
        
        console.log(`[...] Construyendo Tx para ${finalContractId}...`);
        
        const account = await server.getAccount(kp.publicKey());
        
        const contract = new Contract(finalContractId);
        const tx = new TransactionBuilder(account, { fee: '1000', networkPassphrase: Networks.TESTNET })
            .addOperation(contract.call('register_asset', hexToScBytes(manifest.asset_hash), hexToScBytes(manifest.key_commitment)))
            .setTimeout(30)
            .build();
            
        console.log(`[...] Simulando y firmando...`);
        const preparedTx = await server.prepareTransaction(tx);
        preparedTx.sign(kp);
        
        const result = await server.sendTransaction(preparedTx);
        console.log('[OK] Transacción enviada. Hash:', result.hash);

    } else {
        printHelp();
    }
}

main().catch((err) => {
    console.error('[ERROR]', err);
    process.exit(1);
});
