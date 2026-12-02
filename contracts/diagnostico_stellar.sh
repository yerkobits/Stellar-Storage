#!/bin/bash
echo "--- Informe de Diagnóstico Stellar ---"
echo "Stellar CLI Version: $(stellar --version)"
echo "Cargo Version:       $(cargo --version)"
echo "Rustc Version:       $(rustc --version)"
echo "Target Wasm:         $(rustup target list --installed | grep wasm32-unknown-unknown || echo 'No instalado')"
echo "---------------------------------------"
