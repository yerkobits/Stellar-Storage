echo "=== 1. Directorio actual ==="
cd ~/Stellar-Storage/backend/p2p
pwd

echo "=== 2. Cargando variables de .env ==="
export STELLAR_SECRET=$(grep STELLAR_SECRET ../../.env | head -n 1 | cut -d '=' -f2)

echo "=== 3. Intentando descargar el blob da1052342132f01cd10f25a201463244b711c7c36bf14f25d5c0d2cffc73bfdb ==="
node ss_client.js download --cid da1052342132f01cd10f25a201463244b711c7c36bf14f25d5c0d2cffc73bfdb --seed http://localhost:8787 --secret "$STELLAR_SECRET" --out descargado.bin

echo "=== 4. Verificando integridad del archivo descargado ==="
sha256sum descargado.bin
sha256sum mi_archivo.blob
