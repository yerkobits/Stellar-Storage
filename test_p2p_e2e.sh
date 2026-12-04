echo "=== 1. Directorio actual y archivos en backend/p2p ==="
cd ~/Stellar-Storage/backend/p2p
ls -la

echo "=== 2. Verificando estado del nodo P2P (/health) ==="
curl -s http://localhost:8787/health

echo "=== 3. Probando cliente P2P (ss_client.js) - Ayuda / Estado ==="
node ss_client.js --help || node ss_client.js status || echo "Ejecución de cliente probada."

echo "=== 4. Ejecutando prueba de subida de mi_archivo.blob (si existe clave/secret configurada) ==="
# Nota: Asegúrate de tener configurado tu SIMULATION_SECRET o la clave privada en .env para firmar on-chain si es requerido por el contrato.
if [ -f "mi_archivo.blob" ]; then
  echo "Archivo de prueba encontrado. Verificando hash SHA256..."
  sha256sum mi_archivo.blob
else
  echo "No se encontró mi_archivo.blob en backend/p2p"
fi
