#!/usr/bin/env bash
set -euo pipefail

: "${CONTRACT_ID:?set CONTRACT_ID}"
: "${BUYER_SECRET:?set BUYER_SECRET}"
: "${BUYER:?set BUYER (G...)}"
: "${ASSET_HASH:?set ASSET_HASH}"
: "${BUYER_PUBKEY:?set BUYER_PUBKEY (64 hex)}"
NETWORK="${NETWORK:-testnet}"

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$BUYER_SECRET" \
  --network "$NETWORK" \
  -- request_access \
  --buyer "$BUYER" \
  --asset_hash "$ASSET_HASH" \
  --buyer_pubkey "$BUYER_PUBKEY"
