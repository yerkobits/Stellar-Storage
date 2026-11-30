#!/usr/bin/env bash
set -euo pipefail
cd /root/Stellar-Storage
LIB="src/lib.rs"

echo "🔧  Restaurando #[contractevent] (líneas #[] rotas)…"
perl -0777 -i -pe 's/^#\[\]$/#[contractevent]/mg' "$LIB"

echo "🔧  Asegurando imports contractevent y Symbol…"
grep -q '\bcontractevent\b' "$LIB" || sed -i 's/use soroban_sdk::{/use soroban_sdk::{contractevent, /' "$LIB"
grep -q '\bSymbol\b'       "$LIB" || sed -i 's/use soroban_sdk::{/use soroban_sdk::{Symbol, /' "$LIB"

echo "🔧  Convirtiendo .publish(&env) → env.events().publish((), …)…"
perl -0777 -i -pe '
  s{
    (\w+)\s*\{([^{}]*)\}\s*\.publish\(&env\);
  }{
    my ($name, $body) = ($1, $2);
    $body =~ s/\s+$//;
    "env.events().publish((), $name { $body });"
  }xge;
' "$LIB"

echo "🔎  Quedan .publish sin convertir:"
grep -n '\.publish' "$LIB" || echo "  (ninguno ✅)"

echo "🧪  Compilando wasm32v1-none release…"
cargo build --target wasm32v1-none --release

echo "✅  Artefacto:"
ls -lh target/wasm32v1-none/release/*.wasm
