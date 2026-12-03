#!/usr/bin/env bash
# ============================================================
# setup_stellar_storage_vps.sh
# Propuesta A – Seed & Validate (VPS remoto)
# Ejecutar desde el directorio del proyecto (~/Stellar-Storage)
# ============================================================
set -euo pipefail

PROJECT_ROOT="${HOME}/Stellar-Storage"
cd "$PROJECT_ROOT"

echo ">>> Preparando directorio de blobs..."
mkdir -p "backend/p2p/blobs"

echo ">>> Inicializando package.json (si no existe)..."
if [ ! -f "package.json" ]; then
  npm init -y
fi

echo ">>> Instalando dependencias Node.js..."
npm install --save-dev @stellar/stellar-sdk express ws cors dotenv

echo ">>> Parcheando contrato (añadiendo getters read‑only)..."
node scripts/patch_contract.js contracts/src/lib.rs

echo ">>> Creando .env..."
cat > ".env" << 'ENVEOF'
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
NETWORK_PASSPHRASE="YourNetworkPassphraseHere"
CONTRACT_ID=<CONTRACT_ADDRESS>
PORT=8787
PUBLIC_URL=http://<VPS_IP>:8787
BLOBS_DIR=./backend/p2p/blobs
SIMULATION_SECRET=<simulation-secret-or-empty>
ENVEOF
echo "    Edita .env: reemplaza <CONTRACT_ADDRESS>, <VPS_IP> y la passphrase."

echo ">>> Iniciando nodo semilla (foreground). Ctrl+C para detener."
echo "    También puedes ejecutarlo en background: node backend/p2p/seed_node.js &"
cd "backend/p2p"
exec node seed_node.js
