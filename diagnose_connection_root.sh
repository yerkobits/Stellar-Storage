#!/bin/bash
echo "--- Diagnóstico de Conexión Stellar_Storage ---"

echo "1. Verificando procesos escuchando en el puerto 5000:"
ss -tuln | grep 5000

echo -e "\n2. Verificando estado del Firewall (UFW):"
ufw status

echo -e "\n3. Intentando conexión local (curl):"
curl -I http://localhost:5000

echo -e "\n--- Fin del diagnóstico ---"
