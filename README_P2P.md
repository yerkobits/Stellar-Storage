# Stellar_Storage · Propuesta A (Seed & Validate)

## Principio de seguridad
El nodo semilla **solo almacena blobs cifrados**. Nunca recibe el AES key ni el contenido en claro.
La clave AES se cifra para el comprador con X25519 + AES-GCM y se publica on-chain mediante `release_key`.
El nodo semilla autoriza la descarga consultando `can_download(cid, buyer)` en Soroban.

## Instalación
```bash
cd ~/Stellar-Storage/backend
npm install @stellar/stellar-sdk express ws cors dotenv
```

## Parchear y recompilar el contrato
```bash
cd ~/Stellar-Storage
node scripts/patch_contract.js contracts/src/lib.rs
# Recompila y despliega como ya haces:
# ./contracts/compilar_contrato.sh
```

## Configurar entorno
```bash
cp .env.example .env
nano .env
# Rellena CONTRACT_ID, PUBLIC_URL y, si hace falta, SIMULATION_SECRET.
```

## Arrancar nodo semilla
```bash
cd ~/Stellar-Storage
node backend/p2p/seed_node.js
```

## Flujo autor
```bash
# 1. Cifrar
node backend/p2p/ss_client.js encrypt \
  --in mi_archivo.pdf \
  --blob-out mi_archivo.blob \
  --key-out mi_archivo.key.json

# 2. Registrar on-chain con los valores cid y commitment que imprime el paso 1
CONTRACT_ID=... STELLAR_SECRET=... AUTHOR=G... \
ASSET_HASH=<cid> KEY_COMMITMENT=<commitment> PRICE_XLM=12040000 \
./scripts/register_asset.sh

# 3. Subir blob cifrado
node backend/p2p/ss_client.js upload \
  --blob mi_archivo.blob \
  --seed http://TU_IP:8787 \
  --secret S...
```

## Flujo comprador
```bash
# 1. Generar par X25519
node backend/p2p/ss_client.js keygen --out buyer.pem
# Guarda el public_key que imprime.

# 2. Solicitar acceso on-chain
CONTRACT_ID=... BUYER_SECRET=... BUYER=G... \
ASSET_HASH=<cid> BUYER_PUBKEY=<public_key> \
./scripts/request_access.sh
```

## Flujo autor: liberar clave
```bash
# Obtener pubkey X25519 del comprador
node backend/p2p/ss_client.js buyer-pubkey \
  --cid <cid> --buyer G... \
  --rpc https://soroban-testnet.stellar.org \
  --contract C... --network testnet

# Envolver el AES key para ese comprador
node backend/p2p/ss_client.js wrap \
  --key mi_archivo.key.json \
  --buyer-pub <buyer_pubkey_hex> \
  --out wrapped.hex

# Publicar la clave envuelta on-chain
CONTRACT_ID=... STELLAR_SECRET=... AUTHOR=G... \
ASSET_HASH=<cid> BUYER=G... WRAPPED_KEY=$(cat wrapped.hex) \
./scripts/release_key.sh
```

## Flujo comprador: descargar y descifrar
```bash
# 1. Obtener clave envuelta
node backend/p2p/ss_client.js wrapped-key \
  --cid <cid> --buyer G... \
  --rpc https://soroban-testnet.stellar.org \
  --contract C... --network testnet \
  --out wrapped.hex

# 2. Desenvolver y verificar commitment
node backend/p2p/ss_client.js unwrap \
  --wrapped wrapped.hex \
  --priv buyer.pem \
  --commitment <commitment> \
  --out mi_archivo.key.json

# 3. Descargar blob (seed + peers opcionales)
node backend/p2p/ss_client.js download \
  --cid <cid> \
  --seed http://TU_IP:8787 \
  --secret S... \
  --out mi_archivo.blob

# 4. Descifrar
node backend/p2p/ss_client.js decrypt \
  --in mi_archivo.blob \
  --key mi_archivo.key.json \
  --out mi_archivo.pdf
```

## P2P rudimentario
Cualquier usuario que ya tenga el blob puede correr otro `seed_node.js` y anunciarse:
```bash
node backend/p2p/ss_client.js announce \
  --seed ws://TU_IP:8787/peers \
  --cid <cid> \
  --url http://MI_PEER:8787
```
El comprador puede pasar `--peers http://peer1:8787,http://peer2:8787` a `download`.
Cada peer valida `can_download` contra Soroban, así que no necesita confiar en el nodo semilla.
