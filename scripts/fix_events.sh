#!/usr/bin/env bash
set -euo pipefail
cd /root/Stellar-Storage
LIB="src/lib.rs"

echo "🔧  Eliminando #[contractevent] (no existe en SDK 22)..."
sed -i '/^#\[contractevent\]$/d' "$LIB"

echo "🔧  Añadiendo #[contracttype] a los structs de eventos..."
# Los structs de eventos están en líneas 10-45 aprox. Añadimos #[contracttype] antes de cada uno.
perl -0777 -i -pe '
  s/\n(pub struct (AssetRegistered|AccessRequested|KeyReleased|EscrowRefunded))/#[contracttype]\n$1/g;
' "$LIB"

echo "🔧  Convirtiendo publish((), Struct {...}) → publish(Struct {...}, ())..."
# El formato correcto en SDK 22 es publish(topics, data) donde data implementa IntoVal
# Usamos el struct como topic y () como data vacía
perl -0777 -i -pe '
  s/env\.events\(\)\.publish\(\(\),\s*(\w+)\s*\{/env.events().publish($1 {/g;
' "$LIB"

# Ahora hay que cerrar correctamente: el patrón es publish(Struct { ... });  → publish(Struct { ... }, ());
perl -0777 -i -pe '
  s/(env\.events\(\)\.publish\(\w+\s*\{[^}]*\})\s*\);/$1, ());/g;
' "$LIB"

echo "🔎  Verificando..."
grep -n 'env.events().publish' "$LIB"

echo "🧪  Compilando..."
cargo build --target wasm32v1-none --release

echo "✅  Artefacto:"
ls -lh target/wasm32v1-none/release/*.wasm
