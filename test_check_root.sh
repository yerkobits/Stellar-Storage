echo "=== 0. Verificando directorio actual (ls) ==="
pwd
ls -la ~/Stellar-Storage

echo "=== 1. Buscando archivos README o de documentación ==="
find ~/Stellar-Storage -maxdepth 2 -name "*.md"
