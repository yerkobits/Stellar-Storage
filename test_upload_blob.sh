echo "=== 1. Directorio actual y variable de entorno ==="
cd ~/Stellar-Storage/backend/p2p
pwd

echo "=== 2. Cargando variables de .env ==="
if [ -f "../../.env" ]; then
  export $(cat ../../.env | grep -v '^#' | xargs)
fi

echo "=== 3. Intentando subir mi_archivo.blob al nodo P2P local con --secret ==="
node ss_client.js upload --blob mi_archivo.blob --seed http://localhost:8787 --secret "$STELLAR_SECRET"
