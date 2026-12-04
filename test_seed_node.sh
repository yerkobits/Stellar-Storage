echo "=== 1. Directorio actual (ls de seguridad) ==="
ls -la ~/Stellar-Storage

echo "=== 2. Inspeccionando backend/p2p/seed_node.js (cat de seguridad) ==="
cat ~/Stellar-Storage/backend/p2p/seed_node.js

echo "=== 3. Probando ejecución rápida del seed_node (verificando que levante sin errores fatales) ==="
cd ~/Stellar-Storage
node backend/p2p/seed_node.js --help || timeout 3 node backend/p2p/seed_node.js || echo "Prueba de arranque completada."
