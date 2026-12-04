echo "=== 1. Directorio actual (ls de seguridad) ==="
ls -la ~/Stellar-Storage

echo "=== 2. Procesos Node en ejecución ==="
ps aux | grep node

echo "=== 3. Comprobando puerto 8787 (netstat / ss) ==="
ss -tulpn | grep 8787 || netstat -tulnp | grep 8787 || echo "No se pudo usar ss/netstat directamente"

echo "=== 4. Probando endpoint /health del nodo P2P activo ==="
curl -s http://localhost:8787/health || echo "No responde en el puerto 8787"
