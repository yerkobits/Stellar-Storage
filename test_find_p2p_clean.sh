echo "=== 0. Verificando directorio actual (ls) ==="
pwd
ls -la

echo "=== 1. Buscando archivos de JavaScript en el proyecto (excluyendo node_modules) ==="
find . -path ./node_modules -prune -o -name "*.js" -print

echo "=== 2. Listando backend/p2p si existe ==="
ls -la backend/p2p 2>/dev/null || echo "No existe backend/p2p"
