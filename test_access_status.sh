echo "=== 1. Directorio actual ==="
cd ~/Stellar-Storage/backend/p2p
pwd

CID="da1052342132f01cd10f25a201463244b711c7c36bf14f25d5c0d2cffc73bfdb"

echo "=== 2. Consultando acceso on-chain para el CID $CID ==="
node ss_client.js access --cid "$CID" --buyer "$(node -e "const { Keypair } = require('@stellar/stellar-sdk'); console.log(Keypair.fromSecret('SCZJZ5RC57X3LKXSRW5OZZUYRCE43DDFDULKATMMCXEGP4RIKKNJOISA').publicKey());")" --rpc "https://soroban-testnet.stellar.org" --contract "CD4YO4P3DOGIWE6NF7ZDAJAPZCNV2S6T6HIZZ5Z2Q5DQJFUMOGZV35BB"
