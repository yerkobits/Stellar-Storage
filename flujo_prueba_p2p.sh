#!/usr/bin/env bash
set -euo pipefail
cd ~/Stellar-Storage

# ==================== VALORES CONFIGURADOS ====================
CONTRACT_ID="<CONTRACT_ADDRESS>"
STELLAR_SECRET="<STELLAR_SECRET_NO_ENCONTRADO>"
AUTHOR="<AUTHOR_NO_ENCONTRADO>"
BUYER="<BUYER_NO_ENCONTRADO>"
BUYER_SECRET="<BUYER_SECRET_NO_ENCONTRADO>"
VPS_IP="2407:3640:2069:3928::1"
# ==============================================================

echo ">>> 1. Arrancando nodo semilla en background..."
cd backend/p2p
pkill -f seed_node.js 2>/dev/null || true
node seed_node.js > ~/Stellar-Storage/seed_node.log 2>&1 &
SEED_PID=$!
sleep 2
if ! kill -0 $SEED_PID 2>/dev/null; then
  echo "ERROR: seed_node.js no arrancó. Log:"
  cat ~/Stellar-Storage/seed_node.log
  exit 1
fi
echo "   Nodo semilla PID=$SEED_PID OK"

echo ">>> 2. Generando par X25519 del comprador..."
cd ~/Stellar-Storage/backend/p2p
node ss_client.js keygen --out buyer.pem

echo ">>> 3. Cifrando archivo de prueba..."
cd ~/Stellar-Storage
echo "hola mundo stellarseed" > mi_archivo.pdf
node backend/p2p/ss_client.js encrypt \
  --in mi_archivo.pdf \
  --blob-out mi_archivo.blob \
  --key-out mi_archivo.key.json

CID=$(node -e "console.log(JSON.parse(require('fs').readFileSync('mi_archivo.key.json','utf8')).cid)")
COMMITMENT=$(node -e "console.log(JSON.parse(require('fs').readFileSync('mi_archivo.key.json','utf8')).commitment)")
echo "   CID=$CID"
echo "   COMMITMENT=$COMMITMENT"

echo ">>> 4. Registrando activo en contrato..."
CONTRACT_ID=<CONTRACT_ADDRESS> STELLAR_SECRET=<STELLAR_SECRET_NO_ENCONTRADO> AUTHOR=<AUTHOR_NO_ENCONTRADO> \
ASSET_HASH=$CID KEY_COMMITMENT=$COMMITMENT PRICE_XLM=12040000 \
./scripts/register_asset.sh

echo ">>> 5. Subiendo blob cifrado..."
node backend/p2p/ss_client.js upload \
  --blob mi_archivo.blob \
  --seed http://localhost:8787 \
  --secret <STELLAR_SECRET_NO_ENCONTRADO>

echo ">>> 6. Verificando blob..."
curl -s http://localhost:8787/blob/$CID.bin | head -c 20
echo ""

echo ">>> 7. Comprador solicita acceso..."
CONTRACT_ID=<CONTRACT_ADDRESS> BUYER_SECRET=<BUYER_SECRET_NO_ENCONTRADO> BUYER=<BUYER_NO_ENCONTRADO> \
ASSET_HASH=$CID BUYER_PUBKEY="22bb76411e5a97407c090e60bae0286b9acdb539eba75f6400e77a3ad5e79f1e" \
./scripts/request_access.sh

echo ">>> 8. Autor libera clave..."
BUYER_PUBKEY=$(node backend/p2p/ss_client.js buyer-pubkey \
  --cid $CID --buyer <BUYER_NO_ENCONTRADO> \
  --rpc https://soroban-testnet.stellar.org --contract <CONTRACT_ADDRESS> --network testnet)

node backend/p2p/ss_client.js wrap \
  --key mi_archivo.key.json \
  --buyer-pub $BUYER_PUBKEY \
  --out wrapped.hex

CONTRACT_ID=<CONTRACT_ADDRESS> STELLAR_SECRET=<STELLAR_SECRET_NO_ENCONTRADO> AUTHOR=<AUTHOR_NO_ENCONTRADO> \
ASSET_HASH=$CID BUYER=<BUYER_NO_ENCONTRADO> WRAPPED_KEY=$(cat wrapped.hex) \
./scripts/release_key.sh

echo ">>> 9. Comprador descarga..."
cd ~/Stellar-Storage/backend/p2p
node ss_client.js download \
  --cid $CID \
  --secret <BUYER_SECRET_NO_ENCONTRADO> \
  --out ~/Stellar-Storage/mi_archivo_descargado.blob

echo ">>> 10. Comprador desenvuelve clave..."
cd ~/Stellar-Storage
node backend/p2p/ss_client.js wrapped-key \
  --cid $CID --buyer <BUYER_NO_ENCONTRADO> \
  --rpc https://soroban-testnet.stellar.org --contract <CONTRACT_ADDRESS> --network testnet \
  --out wrapped.hex

node backend/p2p/ss_client.js unwrap \
  --wrapped wrapped.hex \
  --priv ~/Stellar-Storage/backend/p2p/buyer.pem \
  --commitment $COMMITMENT \
  --out mi_archivo.key.json

echo ">>> 11. Descifrando..."
node backend/p2p/ss_client.js decrypt \
  --in mi_archivo_descargado.blob \
  --key mi_archivo.key.json \
  --out mi_archivo_descifrado.pdf

echo ""
echo "=== PRUEBA COMPLETADA ==="
echo "Original:   mi_archivo.pdf"
echo "Descifrado: mi_archivo_descifrado.pdf"
diff mi_archivo.pdf mi_archivo_descifrado.pdf && echo "¡COINCIDEN! Flujo P2P OK." || echo "DIFERENCIAS."
