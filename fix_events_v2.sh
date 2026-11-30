#!/usr/bin/env bash
set -euo pipefail
cd /root/Stellar-Storage
LIB="src/lib.rs"

echo "🔧  Corrigiendo formato de eventos (envolviendo en tupla)..."
# Patrón: publish(Struct { ... }, ()) → publish((Struct { ... },), ())
# Nota: La coma dentro de la tupla es necesaria (Struct { ... },)

perl -0777 -i -pe '
  s/env\.events\(\)\.publish\(([^,]+)\s*\{([^}]*)\}\),\s*\(\)\)/env.events().publish(($1 {$2}), ())/g;
' "$LIB"
# Espera, mi regex anterior puede no ser perfecta. Ajustemos la lógica de sustitución:

# Vamos a buscar explícitamente:
# env.events().publish(TipoStruct { ... }, ())
# Y cambiarlo a:
# env.events().publish((TipoStruct { ... },), ())

perl -0777 -i -pe '
  s/env\.events\(\)\.publish\(\s*(\w+)\s*\{([^}]*)\}\s*,\s*\(\)\)/env.events().publish(($1 {$2},), ())/g;
' "$LIB"

echo "🧪  Compilando..."
cargo build --target wasm32v1-none --release

echo "✅  Estado:"
if [ $? -eq 0 ]; then
  echo "¡Compilación exitosa!"
else
  echo "La compilación falló. Revisar errores."
fi
