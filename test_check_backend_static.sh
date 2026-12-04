echo "=== 0. Directorio actual y PM2 status ==="
pwd
pm2 status

echo "=== 1. Contenido de ~/Stellar-Storage/app.js ==="
head -n 50 ~/Stellar-Storage/app.js

echo "=== 2. Estructura de directorios raiz y backend ==="
ls -la ~/Stellar-Storage
ls -la ~/Stellar-Storage/backend
ls -la ~/Stellar-Storage/frontend/dist
