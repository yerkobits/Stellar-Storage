#!/bin/bash
echo "--- Reiniciando Stellar_Storage ---"

# 1. Encontrar y matar cualquier proceso en el puerto 5000
PID=$(lsof -t -i:5000)
if [ ! -z "$PID" ]; then
  echo "Matando proceso colgado con PID: $PID"
  kill -9 $PID
else
  echo "No hay procesos ocupando el puerto 5000."
fi

# 2. Intentar ejecutar el servidor en segundo plano
echo "Iniciando servidor..."
# Usamos nohup para que no se cierre si cierras la terminal
nohup node server.js > server.log 2>&1 &

echo "Servidor iniciado. Revisa server.log si hay problemas."
# Esperar un segundo y probar localmente
sleep 2
curl -I http://localhost:5000
