#!/usr/bin/env bash
set -euo pipefail
cd ~/Stellar-Storage

echo ">>> Obteniendo clave pública del autor (mi_identidad)..."
AUTHOR=$(stellar keys address mi_identidad 2>/dev/null)
echo "AUTHOR=$AUTHOR"

echo ">>> Obteniendo clave secreta del autor..."
STELLAR_SECRET=$(stellar keys show mi_identidad --secret 2>/dev/null)
echo "STELLAR_SECRET=$STELLAR_SECRET"

echo ">>> Detectando CONTRACT_ID desplegado..."
CONTRACT_ID=$(stellar contract id --network testnet 2>/dev/null || echo "")
if [ -z "$CONTRACT_ID" ]; then
  echo "   No hay contrato desplegado. Desplegando uno nuevo..."
  # Si tienes un contract was, intenta deployar
  if [ -f "contracts/target/wasm32v1-none/release/stellar_storage.wasm" ]; then
    CONTRACT_ID=$(stellar contract deploy \
      --wasm contracts/target/wasm32v1-none/release/stellar_storage.wasm \
      --source mi_identidad \
      --network testnet 2>/dev/null)
    echo "   Contrato desplegado: $CONTRACT_ID"
  else
    echo "   ERROR: No hay wasm compilado. Compila primero con: cd contracts && cargo build --target wasm32v1-none --release"
    CONTRACT_ID="<CONTRACT_ID_PENDIENTE>"
  fi
else
  echo "   Contrato existente: $CONTRACT_ID"
fi

echo ">>> Generando claves del comprador..."
BUYER_SECRET=$(stellar keys generate --network testnet --no-fund 2>/dev/null)
BUYER=$(echo "$BUYER_SECRET" | stellar keys address 2>/dev/null)
echo "BUYER=$BUYER"
echo "BUYER_SECRET=$BUYER_SECRET"

echo ""
echo "=== VALORES REALES ==="
echo "CONTRACT_ID=$CONTRACT_ID"
echo "STELLAR_SECRET=$STELLAR_SECRET"
echo "AUTHOR=$AUTHOR"
echo "BUYER=$BUYER"
echo "BUYER_SECRET=$BUYER_SECRET"
