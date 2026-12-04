echo "=== 0. Verificando directorio actual (ls) ==="
pwd
ls -la

echo "=== 1. Inspeccionando backend/p2p/.env ==="
cd ~/Stellar-Storage/backend/p2p
pwd
cat .env 2>/dev/null || echo "No existe .env en p2p"

echo "=== 2. Inspeccionando backend/p2p/ss_client.js ==="
cat -n ss_client.js | head -n 100
