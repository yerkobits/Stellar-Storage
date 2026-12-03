#!/bin/bash
echo "=== Entorno Rust / Soroban ==="
which cargo && cargo --version
which soroban && soroban --version
echo ""
echo "=== Estructura actual del proyecto ==="
ls -la ~/Stellar-Storage/
echo ""
echo "=== ¿Existe carpeta contracts? ==="
ls -la ~/Stellar-Storage/contracts 2>/dev/null || echo "No existe ~/Stellar-Storage/contracts"
