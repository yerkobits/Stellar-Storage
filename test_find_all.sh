echo "=== 0. Verificando directorio actual (ls) ==="
pwd
ls -la

echo "=== 1. Buscando todos los archivos en el proyecto ==="
find . -path ./node_modules -prune -o -print
