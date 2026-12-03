#!/usr/bin/env bash
set -euo pipefail
cd ~/Stellar-Storage

# ===== VALORES REALES (ya obtenidos) =====
export STELLAR_SECRET="SCZJZ5RC57X3LKXSRW5OZZUYRCE43DDFDULKATMMCXEGP4RIKKNJOISA"
export AUTHOR="GCDVUUUGZPV454HQBNBHCCOOM7BR2WPPURGRIVLZNGJGJV2G7VJNOJMV"

# ===== 1. WASM =====
WASM="$HOME/Stellar-Storage/contracts/target/wasm32v1-none/release/stellar_storage_contracts.wasm"
if [ ! -f "$WASM" ]; then
  echo "ERROR: WASM no encontrado en $WASM"
  echo "Compila primero con: cd ~/Stellar-Storage/contracts && stellar contract build"
  exit 1
fi

# ===== 2. Contrato (deploy si no existe) =====
CONTRACT_ID="${CONTRACT_ID:-}"
if [ -z "$CONTRACT_ID" ]; then
  echo ">>> Desplegando contrato..."
  CONTRACT_ID=$(stellar contract deploy --wasm "$WASM" --source mi_identidad --network testnet 2>/dev/null)
fi
echo ">>> CONTRACT_ID=$CONTRACT_ID"

# ===== 3. Comprador (generar si no existe) =====
if ! stellar keys address comprador &>/dev/null; then
  echo ">>> Generando comprador 'comprador'..."
  stellar keys generate --network testnet comprador
fi
BUYER=$(stellar keys address comprador)
BUYER_SECRET=$(stellar keys secret comprador)
echo ">>> BUYER=$BUYER"

# ===== 4. .env del backend =====
VPS_IP=$(curl -s ifconfig.me)
cat > backend/p2p/.env << ENVEOF
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
NETWORK_PASSPHRASE="Test SDF Network ; September 2015"
CONTRACT_ID=${CONTRACT_ID}
PORT=8787
PUBLIC_URL=http://${VPS_IP}:8787
BLOBS_DIR=./blobs
STELLAR_SECRET=${STELLAR_SECRET}
AUTHOR=${AUTHOR}
BUYER=${BUYER}
BUYER_SECRET=${BUYER_SECRET}
ENVEOF

# ===== 5. flujo_prueba_p2p.sh (se genera vacío, se completa después) =====
cat > ~/Stellar-Storage/flujo_prueba_p2p.sh << 'FLOEOF'
#!/usr/bin/env bash
set -euo pipefail
source ~/Stellar-Storage/backend/p2p/.env
echo "Flujo P2P cargado. Ver .env para variables."
FLOEOF
chmod +x ~/Stellar-Storage/flujo_prueba_p2p.sh

echo "=== CONFIGURACIÓN COMPLETA ==="
echo "CONTRACT_ID=$CONTRACT_ID"
echo "AUTHOR=$AUTHOR"
echo "BUYER=$BUYER"
echo "WASM=$WASM"
