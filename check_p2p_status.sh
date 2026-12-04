echo "=== 1. Verificación de directorio actual (ls de seguridad) ==="
ls -la ~/Stellar-Storage

echo "=== 2. Estado de archivos en backend/p2p ==="
ls -la ~/Stellar-Storage/backend/p2p

echo "=== 3. Comprobando nodo P2P y dependencias ==="
cd ~/Stellar-Storage
node -v
npm list --depth=0
