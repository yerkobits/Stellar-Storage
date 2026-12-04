echo "=== 0. Verificando directorio actual (ls) ==="
pwd
ls -la

echo "=== 1. Buscando archivos seed_node.js o ss_client.js en todo el proyecto ==="
find . -name "seed_node.js" -o -name "ss_client.js" -o -name "*.js"

echo "=== 2. Listando backend/ y node/ si existen ==="
ls -la backend/ 2>/dev/null || true
ls -la node/ 2>/dev/null || true
ls -la backend/p2p/ 2>/dev/null || true
