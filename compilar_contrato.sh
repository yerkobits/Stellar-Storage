#!/usr/bin/env bash
set -euo pipefail
cd ~/Stellar-Storage

echo ">>> Verifying cargo availability..."
if ! command -v cargo &>/dev/null; then
  echo "ERROR: 'cargo' no encontrado en PATH."
  echo "Instala Rust: https://rust-lang.org/learn/get-started"
  exit 1
fi

echo ">>> Building contract WASM..."
cd contracts
cargo build --target wasm32v1-none --release 2>&1

if [ $? -eq 0 ] && [ -f "target/wasm32v1-none/release/stellar_storage.wasm" ]; then
  echo "=== Contract compiled successfully ==="
  echo "WASM path: contracts/target/wasm32v1-none/release/stellar_storage.wasm"
  
  echo ">>> Now run the full config script:"
  echo "~/Stellar-Storage/configurar_todo.sh"
else
  echo "Build failed or WASM not generated."
  exit 1
fi
