#!/usr/bin/env bash
set -euo pipefail
cd ~/Stellar-Storage

echo ">>> Buscando configuración existente..."
# Buscar archivos de configuración comunes
CONFIG_FILES=(
  "stellar.env"
  "contracts/stellar.env"
  "contracts/configurar_entorno.sh"
  "contracts/.env"
  ".env"
  "contracts/contract.env"
  "config/stellar.env"
)
FOUND_CONFIG=""
for f in "${CONFIG_FILES[@]}"; do
  if [ -f "$f" ]; then
    echo "  Encontrado: $f"
    FOUND_CONFIG="$f"
  fi
done

# Extraer valores de los archivos encontrados
CONTRACT_ID=""
STELLAR_SECRET=""
AUTHOR=""
BUYER=""
BUYER_SECRET=""
NETWORK_PASSPHRASE="Test SDF Network ; September 2015"
SOROBAN_RPC_URL="https://soroban-testnet.stellar.org"

if [ -n "$FOUND_CONFIG" ]; then
  echo ">>> Extrayendo valores de $FOUND_CONFIG..."
  # Intentar leer variables comunes
  while IFS='=' read -r key value; do
    key=$(echo "$key" | xargs)
    value=$(echo "$value" | xargs)
    case "$key" in
      CONTRACT_ID|contract_id|CONTRACTID) CONTRACT_ID="$value" ;;
      STELLAR_SECRET|STELLAR_SECRET_KEY|SECRET_KEY|secret_key) STELLAR_SECRET="$value" ;;
      AUTHOR|AUTHOR_ADDRESS|AUTHOR_PUBLIC) AUTHOR="$value" ;;
      BUYER|BUYER_ADDRESS|BUYER_PUBLIC) BUYER="$value" ;;
      BUYER_SECRET|BUYER_SECRET_KEY|BUYER_PRIVATE) BUYER_SECRET="$value" ;;
      NETWORK_PASSPHRASE|NETWORK) NETWORK_PASSPHRASE="$value" ;;
      SOROBAN_RPC_URL|RPC_URL) SOROBAN_RPC_URL="$value" ;;
    esac
  done < "$FOUND_CONFIG"
fi

# Si no se encontró CONTRACT_ID, intentar generarlo con stellar CLI
if [ -z "$CONTRACT_ID" ]; then
  echo ">>> No se encontró CONTRACT_ID. Intentando detectar contrato desplegado..."
  if command -v stellar &> /dev/null; then
    CONTRACT_ID=$(stellar contract id --network testnet 2>/dev/null || echo "")
    if [ -n "$CONTRACT_ID" ]; then
      echo "  Contrato detectado: $CONTRACT_ID"
    fi
  fi
fi

# Generar claves si faltan
if [ -z "$STELLAR_SECRET" ] || [ -z "$AUTHOR" ]; then
  echo ">>> Generando par de claves Stellar para el autor..."
  if command -v stellar &> /dev/null; then
    STELLAR_SECRET=$(stellar keys generate --network testnet --no-fund 2>/dev/null || echo "")
    if [ -n "$STELLAR_SECRET" ]; then
      AUTHOR=$(echo "$STELLAR_SECRET" | stellar keys address 2>/dev/null || echo "")
      echo "  Autor generado: $AUTHOR"
    fi
  fi
fi

# Generar claves del comprador si faltan
if [ -z "$BUYER" ] || [ -z "$BUYER_SECRET" ]; then
  echo ">>> Generando par de claves Stellar para el comprador..."
  if command -v stellar &> /dev/null; then
    BUYER_SECRET=$(stellar keys generate --network testnet --no-fund 2>/dev/null || echo "")
    if [ -n "$BUYER_SECRET" ]; then
      BUYER=$(echo "$BUYER_SECRET" | stellar keys address 2>/dev/null || echo "")
      echo "  Comprador generado: $BUYER"
    fi
  fi
fi

# Valores por defecto si aún faltan
CONTRACT_ID="${CONTRACT_ID:-<CONTRACT_ID_NO_ENCONTRADO>}"
STELLAR_SECRET="${STELLAR_SECRET:-<STELLAR_SECRET_NO_ENCONTRADO>}"
AUTHOR="${AUTHOR:-<AUTHOR_NO_ENCONTRADO>}"
BUYER="${BUYER:-<BUYER_NO_ENCONTRADO>}"
BUYER_SECRET="${BUYER_SECRET:-<BUYER_SECRET_NO_ENCONTRADO>}"
VPS_IP="$(curl -s ifconfig.me 2>/dev/null || echo "localhost")"

echo ">>> Configurando .env..."
mkdir -p backend/p2p
cat > backend/p2p/.env << ENVEOF
SOROBAN_RPC_URL=${SOROBAN_RPC_URL}
NETWORK_PASSPHRASE="${NETWORK_PASSPHRASE}"
CONTRACT_ID=${CONTRACT_ID}
PORT=8787
PUBLIC_URL=http://${VPS_IP}:8787
BLOBS_DIR=./blobs
SIMULATION_SECRET=
ENVEOF

echo ">>> Generando flujo_prueba_p2p.sh con valores reales..."
cat > ~/Stellar-Storage/flujo_prueba_p2p.sh << FLOEOF
#!/usr/bin/env bash
set -euo pipefail
cd ~/Stellar-Storage

# ==================== VALORES CONFIGURADOS ====================
CONTRACT_ID="${CONTRACT_ID}"
STELLAR_SECRET="${STELLAR_SECRET}"
AUTHOR="${AUTHOR}"
BUYER="${BUYER}"
BUYER_SECRET="${BUYER_SECRET}"
VPS_IP="$(curl -s ifconfig.me)"
# ==============================================================

echo ">>> 1. Arrancando nodo semilla en background..."
cd backend/p2p
pkill -f seed_node.js 2>/dev/null || true
node seed_node.js > ~/Stellar-Storage/seed_node.log 2>&1 &
SEED_PID=\$!
sleep 2
if ! kill -0 \$SEED_PID 2>/dev/null; then
  echo "ERROR: seed_node.js no arrancó. Log:"
  cat ~/Stellar-Storage/seed_node.log
  exit 1
fi
echo "   Nodo semilla PID=\$SEED_PID OK"

echo ">>> 2. Generando par X25519 del comprador..."
cd ~/Stellar-Storage/backend/p2p
node ss_client.js keygen --out buyer.pem

echo ">>> 3. Cifrando archivo de prueba..."
cd ~/Stellar-Storage
echo "hola mundo stellarseed" > mi_archivo.pdf
node backend/p2p/ss_client.js encrypt \\
  --in mi_archivo.pdf \\
  --blob-out mi_archivo.blob \\
  --key-out mi_archivo.key.json

CID=\$(node -e "console.log(JSON.parse(require('fs').readFileSync('mi_archivo.key.json','utf8')).cid)")
COMMITMENT=\$(node -e "console.log(JSON.parse(require('fs').readFileSync('mi_archivo.key.json','utf8')).commitment)")
echo "   CID=\$CID"
echo "   COMMITMENT=\$COMMITMENT"

echo ">>> 4. Registrando activo en contrato..."
CONTRACT_ID=${CONTRACT_ID} STELLAR_SECRET=${STELLAR_SECRET} AUTHOR=${AUTHOR} \\
ASSET_HASH=\$CID KEY_COMMITMENT=\$COMMITMENT PRICE_XLM=12040000 \\
./scripts/register_asset.sh

echo ">>> 5. Subiendo blob cifrado..."
node backend/p2p/ss_client.js upload \\
  --blob mi_archivo.blob \\
  --seed http://localhost:8787 \\
  --secret ${STELLAR_SECRET}

echo ">>> 6. Verificando blob..."
curl -s http://localhost:8787/blob/\$CID.bin | head -c 20
echo ""

echo ">>> 7. Comprador solicita acceso..."
CONTRACT_ID=${CONTRACT_ID} BUYER_SECRET=${BUYER_SECRET} BUYER=${BUYER} \\
ASSET_HASH=\$CID BUYER_PUBKEY="22bb76411e5a97407c090e60bae0286b9acdb539eba75f6400e77a3ad5e79f1e" \\
./scripts/request_access.sh

echo ">>> 8. Autor libera clave..."
BUYER_PUBKEY=\$(node backend/p2p/ss_client.js buyer-pubkey \\
  --cid \$CID --buyer ${BUYER} \\
  --rpc https://soroban-testnet.stellar.org --contract ${CONTRACT_ID} --network testnet)

node backend/p2p/ss_client.js wrap \\
  --key mi_archivo.key.json \\
  --buyer-pub \$BUYER_PUBKEY \\
  --out wrapped.hex

CONTRACT_ID=${CONTRACT_ID} STELLAR_SECRET=${STELLAR_SECRET} AUTHOR=${AUTHOR} \\
ASSET_HASH=\$CID BUYER=${BUYER} WRAPPED_KEY=\$(cat wrapped.hex) \\
./scripts/release_key.sh

echo ">>> 9. Comprador descarga..."
cd ~/Stellar-Storage/backend/p2p
node ss_client.js download \\
  --cid \$CID \\
  --secret ${BUYER_SECRET} \\
  --out ~/Stellar-Storage/mi_archivo_descargado.blob

echo ">>> 10. Comprador desenvuelve clave..."
cd ~/Stellar-Storage
node backend/p2p/ss_client.js wrapped-key \\
  --cid \$CID --buyer ${BUYER} \\
  --rpc https://soroban-testnet.stellar.org --contract ${CONTRACT_ID} --network testnet \\
  --out wrapped.hex

node backend/p2p/ss_client.js unwrap \\
  --wrapped wrapped.hex \\
  --priv ~/Stellar-Storage/backend/p2p/buyer.pem \\
  --commitment \$COMMITMENT \\
  --out mi_archivo.key.json

echo ">>> 11. Descifrando..."
node backend/p2p/ss_client.js decrypt \\
  --in mi_archivo_descargado.blob \\
  --key mi_archivo.key.json \\
  --out mi_archivo_descifrado.pdf

echo ""
echo "=== PRUEBA COMPLETADA ==="
echo "Original:   mi_archivo.pdf"
echo "Descifrado: mi_archivo_descifrado.pdf"
diff mi_archivo.pdf mi_archivo_descifrado.pdf && echo "¡COINCIDEN! Flujo P2P OK." || echo "DIFERENCIAS."
FLOEOF

chmod +x ~/Stellar-Storage/flujo_prueba_p2p.sh

echo ""
echo "=== RESUMEN DE CONFIGURACIÓN ==="
echo "CONTRACT_ID:      ${CONTRACT_ID}"
echo "STELLAR_SECRET:   ${STELLAR_SECRET:0:8}...${STELLAR_SECRET: -4}"
echo "AUTHOR:           ${AUTHOR}"
echo "BUYER:            ${BUYER}"
echo "BUYER_SECRET:     ${BUYER_SECRET:0:8}...${BUYER_SECRET: -4}"
echo ""
echo "Archivos generados:"
echo "  backend/p2p/.env"
echo "  flujo_prueba_p2p.sh"
echo ""
echo "Siguiente paso: ejecuta ~/Stellar-Storage/flujo_prueba_p2p.sh"
