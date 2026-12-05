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

// Helpers para convertir tipos a ScVal
const hexToScBytes = (hex) => xdr.ScVal.scvBytes(Buffer.from(hex, 'hex'));
const stringToScVal = (str) => xdr.ScVal.scvString(str);
const i128ToScVal = (num) => xdr.ScVal.scvI128(xdr.Int128Parts.fromI128(BigInt(num)));

function printHelp() {
    console.log('=== Stellar_Storage CLI ===');
    console.log('Comandos:');
    console.log('  keygen                                         - Genera par de llaves X25519');
    console.log('  encrypt <archivo>                              - Cifra archivo y genera manifest');
    console.log('  wrap-key <manifest.json> <pubkey> <out.hex>    - Envuelve clave para un comprador');
    console.log('  decrypt <archivo.stst> <aes_key> <out_file>    - Descifra archivo');
    console.log('  register-asset <manifest.json> [id] [secret]   - Registra activo en Soroban');
}

async function main() {
    if (command === 'keygen') {
        const kp = generateX25519Keypair();
        console.log(JSON.stringify(kp, null, 2));
    } else if (command === 'encrypt') {
        const [,, filePath] = args;
        if (!filePath) {
            console.error('Uso: node client/index.js encrypt <archivo>');
            process.exit(1);
        }
        const data = fs.readFileSync(filePath);
        const result = encryptPayload(data);
        
        // Guardar blob y manifest
        fs.writeFileSync(`${filePath}.stst`, result.encryptedBlob);
        fs.writeFileSync(`${filePath}.manifest.json`, JSON.stringify({
            asset_hash: result.assetHashHex,
            key_commitment: result.keyCommitmentHex,
            aes_key: result.aesKeyHex,
            original_file: filePath
        }, null, 2));
        console.log(`[OK] Archivo cifrado. Manifest generado: ${filePath}.manifest.json`);
    } else if (command === 'wrap-key') {
        const [,, manifestPath, buyerPubKey, outputPath] = args;
        if (!manifestPath || !buyerPubKey || !outputPath) {
            console.error('Uso: node client/index.js wrap-key <manifest.json> <buyer_pubkey_hex> <output_file>');
            process.exit(1);
        }
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        const wrappedKeyHex = wrapKeyForBuyer(manifest.aes_key, buyerPubKey, manifest.asset_hash);
        fs.writeFileSync(outputPath, wrappedKeyHex);
        console.log(`[OK] Clave envuelta guardada en: ${outputPath}`);
    } else if (command === 'decrypt') {
        const [,, ststPath, aesKeyHex, outputPath] = args;
        if (!ststPath || !aesKeyHex || !outputPath) {
            console.error('Uso: node client/index.js decrypt <archivo.stst> <aes_key_hex> <output_file>');
            process.exit(1);
        }
        const ststBuffer = fs.readFileSync(ststPath);
        const decrypted = decryptPayload(ststBuffer, aesKeyHex);
        fs.writeFileSync(outputPath, decrypted);
        console.log(`[OK] Archivo descifrado guardado en: ${outputPath}`);
    } else if (command === 'register-asset') {
        const [,, manifestPath, contractId, secretKey] = args;
        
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
        
        // Argumentos: author (address), asset_hash (bytes), key_commitment (bytes), price_xlm (i128), content_uri (string)
        const authorAddress = xdr.ScVal.scvAddress(xdr.ScAddress.scAddressTypeAccount(xdr.PublicKey.publicKeyTypeEd25519(kp.rawPublicKey())));
        
        const contract = new Contract(finalContractId);
        const tx = new TransactionBuilder(account, { fee: '1000', networkPassphrase: Networks.TESTNET })
            .addOperation(contract.call(
                'register_asset', 
                authorAddress,
                hexToScBytes(manifest.asset_hash), 
                hexToScBytes(manifest.key_commitment),
                i128ToScVal(manifest.price_xlm || 0),
                stringToScVal(manifest.content_uri || 'ipfs://placeholder')
            ))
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
