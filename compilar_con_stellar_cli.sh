#!/usr/bin/env bash
set -euo pipefail
cd ~/Stellar-Storage

echo ">>> Verificando versión de stellar-cli..."
stellar --version

echo ">>> Intentando build con stellar contract build..."
cd contracts
stellar contract build 2>&1

if [ -f "target/wasm32v1-none/release/stellar_storage.wasm" ]; then
  echo "=== Build exitoso ==="
  ls -la target/wasm32v1-none/release/stellar_storage.wasm
  echo ">>> Ahora ejecuta: ~/Stellar-Storage/configurar_todo.sh"
else
  echo "Build falló. Verificando si hay versión compatible..."
  
  # Verificar Cargo.toml para ver versión de soroban-sdk
  echo ""
  echo ">>> Dependencias en Cargo.toml:"
  grep -A2 -B2 "soroban-sdk" Cargo.toml 2>/dev/null || echo "No encontrado"
fi
