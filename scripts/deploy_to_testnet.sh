#!/usr/bin/env bash
# Script corregido para usar wasm32v1-none

# 1. Compilar usando el nuevo target
echo "Compilando contrato con wasm32v1-none..."
cargo build --manifest-path contracts/Cargo.toml --target wasm32v1-none --release

# 2. Desplegar
# Asegúrate de cambiar 'mi-identidad' por tu identidad real
echo "Desplegando en Testnet..."
CONTRACT_ID=$(soroban contract deploy \
  --wasm contracts/target/wasm32v1-none/release/tu_contrato.wasm \
  --source mi-identidad \
  --network testnet)

echo "------------------------------------------------"
echo "DESPLIEGUE EXITOSO"
echo "CONTRACT_ID: $CONTRACT_ID"
echo "------------------------------------------------"
