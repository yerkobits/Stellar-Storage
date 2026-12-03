echo "=== 1. Directorio actual (ls de seguridad) ==="
ls -la ~/Stellar-Storage

echo "=== 2. Moviendo scripts temporales y de diagnóstico a la carpeta _debug/ ==="
mkdir -p ~/Stellar-Storage/_debug
mv -v ~/Stellar-Storage/check_env*.sh ~/Stellar-Storage/_debug/ 2>/dev/null || true
mv -v ~/Stellar-Storage/debug_*.js ~/Stellar-Storage/_debug/ 2>/dev/null || true
mv -v ~/Stellar-Storage/find_*.sh ~/Stellar-Storage/_debug/ 2>/dev/null || true
mv -v ~/Stellar-Storage/find_*.js ~/Stellar-Storage/_debug/ 2>/dev/null || true
mv -v ~/Stellar-Storage/inspect_*.sh ~/Stellar-Storage/_debug/ 2>/dev/null || true
mv -v ~/Stellar-Storage/update_*.sh ~/Stellar-Storage/_debug/ 2>/dev/null || true
mv -v ~/Stellar-Storage/fix_and_run_debug.sh ~/Stellar-Storage/_debug/ 2>/dev/null || true
mv -v ~/Stellar-Storage/list_env_vars.js ~/Stellar-Storage/_debug/ 2>/dev/null || true
mv -v ~/Stellar-Storage/*.log ~/Stellar-Storage/_debug/ 2>/dev/null || true

echo "=== 3. Asegurando que .env esté ignorado en git ==="
cd ~/Stellar-Storage
if ! grep -q "\.env" .gitignore; then
  echo ".env" >> .gitignore
  echo ".env añadido a .gitignore"
fi
git rm --cached .env 2>/dev/null || echo ".env ya estaba fuera del índice de git"

echo "=== 4. Estado actual de Git ==="
git status
