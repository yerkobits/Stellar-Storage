echo "=== 0. Verificando directorio actual (ls) ==="
pwd
ls -la

echo "=== 1. Inspeccionando seed_node.js (primeras 100 líneas) ==="
cat -n seed_node.js | head -n 100

echo "=== 2. Inspeccionando función download en ss_client.js ==="
grep -n -C 15 "download" ss_client.js | head -n 50
