#!/bin/bash
echo "--- Verificando instalación de soroban-cli ---"
if command -v soroban &> /dev/null; then
    soroban --version
else
    echo "ERROR: soroban no encontrado en el PATH."
    exit 1
fi

echo "--- Verificando target WASM para Rust (necesario para contratos) ---"
rustup target add wasm32-unknown-unknown
if rustup target list --installed | grep -q "wasm32-unknown-unknown"; then
    echo "Target wasm32-unknown-unknown instalado correctamente."
else
    echo "ERROR: Falló la instalación del target WASM."
    exit 1
fi
echo "Entorno listo para desarrollar contratos."
