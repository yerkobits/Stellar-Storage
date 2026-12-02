#!/bin/bash
echo "--- Limpiando caché de compilación ---"
cargo clean

echo "--- Iniciando nueva compilación ---"
stellar contract build

if [ $? -eq 0 ]; then
    echo "--- Compilación exitosa ---"
    # Verificamos si se creó el archivo
    ls -l target/wasm32-unknown-unknown/release/*.wasm
else
    echo "--- La compilación falló ---"
    exit 1
fi
