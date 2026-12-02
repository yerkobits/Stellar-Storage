#!/usr/bin/env bash
set -euo pipefail
PROJECT="/root/Stellar-Storage"
cd "$PROJECT"

# 1. Binario system roto + PATH
echo "🔧  Eliminando /usr/local/bin/stellar (roto)…"
rm -f /usr/local/bin/stellar
grep -q 'export PATH.*\.cargo/bin' ~/.bashrc || echo 'export PATH="$HOME/.cargo/bin:$PATH"' >> ~/.bashrc
export PATH="$HOME/.cargo/bin:$PATH"

# 2. Cargo.toml ← versiones exactas del lockfile
echo "📦  Ajustando Cargo.toml a versiones del lockfile…"
cat > Cargo.toml <<'TOML'
[package]
name = "stellar_storage_contracts"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
soroban-sdk = "22.0.11"

[dev-dependencies]
soroban-sdk = { version = "22.0.11", features = ["testutils"] }

[profile.release]
overflow-checks = true
TOML

# 3. src/lib.rs — quitar 'contractevent' del use + reescribir .publish()
echo "🛠  Corrigiendo imports y eventos en src/lib.rs…"
LIB="src/lib.rs"

# 3a. Borra 'contractevent,' del use inicial
sed -i 's/\bcontractevent,\?\s*//g' "$LIB"
sed -i 's/use soroban_sdk::{/use soroban_sdk::{/' "$LIB"  # normaliza espacios

# 3b. Convierte EventStruct { ... }.publish(&env);  →  env.events().publish(((EventStruct { ... }), ()));
perl -0777 -i -pe '
  s/(\w+)\s*\{ (.*?) \}\s*\.publish\(&env\);/env.events().publish((( $1 { $2 } ), ()));/gs
' "$LIB"

# 3c. Verificación rápida
echo "--- Comprobando que no quede .publish(&env) ---"
grep -n '\.publish(&env)' "$LIB" && echo "⚠️  Aún hay patrones sin convertir" || echo "✅  Limpio"

# 4. Compilación limpia
echo "🧹  cargo clean && cargo build --target wasm32v1-none --release"
cargo clean
cargo build --target wasm32v1-none --release

echo "✅  Artefacto generado:"
ls -lh target/wasm32v1-none/release/*.wasm
