#!/usr/bin/env bash
set -euo pipefail
cd ~/Stellar-Storage/backend

echo ">>> Instalando dependencias faltantes (ws, dotenv)..."
npm install --save ws dotenv

echo ">>> Verificando que ws y dotenv estén instalados..."
node -e "require('ws'); require('dotenv'); console.log('ws y dotenv OK');"

echo ">>> Probando seed_node.js en primer plano (5s)..."
cd ~/Stellar-Storage/backend/p2p
timeout 5 node seed_node.js 2>&1 || true

echo ">>> Fin de diagnóstico."
