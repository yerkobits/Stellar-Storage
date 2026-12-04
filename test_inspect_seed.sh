echo "=== 0. Directorio actual (ls) ==="
pwd
ls -la

echo "=== 1. Inspeccionando seed_node.js en backend/p2p ==="
cd ~/Stellar-Storage/backend/p2p
pwd
grep -n -C 20 "download" seed_node.js || cat seed_node.js
