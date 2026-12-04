echo "=== 0. Verificando directorio actual (ls) ==="
pwd
ls -la

echo "=== 1. Inspeccionando backend/server.js ==="
cd ~/Stellar-Storage/backend
pwd
cat -n server.js | head -n 120

echo "=== 2. Inspeccionando backend/sync_payments.js ==="
cat -n sync_payments.js | head -n 100
