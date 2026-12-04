echo "=== 1. Verificando frontend/dist ==="
ls -la ~/Stellar-Storage/frontend/dist

echo "=== 2. Compilando frontend nuevamente (por si acaso) ==="
cd ~/Stellar-Storage/frontend
npm run build
ls -la ~/Stellar-Storage/frontend/dist

echo "=== 3. Copiando dist a backend/public o ajustando server.js ==="
# Opción limpia: hacer que express sirva frontend/dist
cd ~/Stellar-Storage/backend
# Vamos a ver si podemos actualizar server.jss para apuntar a ../frontend/dist
