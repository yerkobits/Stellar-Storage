#!/usr/bin/env bash
echo "=== Diagnóstico de entorno para despliegue en Soroban ==="

# Verificar Soroban CLI
if command -v soroban &> /dev/null; then
    echo "[OK] Soroban CLI instalado: $(soroban --version)"
else
    echo "[ERROR] Soroban CLI no encontrado. Instálalo siguiendo: https://soroban.stellar.org/docs/getting-started/setup"
fi

# Verificar Cargo
if command -v cargo &> /dev/null; then
    echo "[OK] Cargo instalado: $(cargo --version)"
else
    echo "[ERROR] Cargo no encontrado."
fi

# Verificar target de compilación WASM
if rustup target list --installed | grep -q "wasm32-unknown-unknown"; then
    echo "[OK] Target wasm32-unknown-unknown instalado."
else
    echo "[AVISO] Target wasm32-unknown-unknown no instalado. Instálalo con: rustup target add wasm32-unknown-unknown"
fi
