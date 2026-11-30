#!/bin/bash
echo "--- Iniciando Diagnóstico de Entorno (Stellar_Storage) ---"

# 1. Verificar Rust
if command -v rustc &> /dev/null; then
    echo "[OK] Rust instalado: $(rustc --version)"
else
    echo "[!] Rust no detectado. Necesitas instalar Rust (rustup)."
fi

# 2. Verificar Soroban CLI
if command -v soroban &> /dev/null; then
    echo "[OK] Soroban CLI instalado: $(soroban --version)"
else
    echo "[!] Soroban CLI no detectado. Debes instalarlo (cargo install --locked soroban-cli)."
fi

# 3. Verificar Node.js (necesario para el cliente/scripts)
if command -v node &> /dev/null; then
    echo "[OK] Node.js instalado: $(node -v)"
else
    echo "[!] Node.js no detectado."
fi

# 4. Verificar carpetas del proyecto
echo "--- Verificando estructura del repositorio ---"
[ -d "contracts" ] && echo "[OK] Carpeta contracts encontrada." || echo "[!] Falta carpeta contracts."
[ -d "node" ] && echo "[OK] Carpeta node encontrada." || echo "[!] Falta carpeta node."
[ -d "client" ] && echo "[OK] Carpeta client encontrada." || echo "[!] Falta carpeta client."

echo "--- Fin del Diagnóstico ---"
