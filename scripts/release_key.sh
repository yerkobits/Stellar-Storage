#!/usr/bin/env bash
set -euo pipefail

: "${CONTRACT_ID:?set CONTRACT_ID}"
: "${STELLAR_SECRET:?set STELLAR_SECRET}"
: "${AUTHOR:?set AUTHOR (G...)}"
: "${ASSET_HASH:?set ASSET_HASH}"
: "${BUYER:?set BUYER (G...)}"
: "${WRAPPED_KEY:?set WRAPPED_KEY (hex)}"
NETWORK="${NETWORK:-testnet}"

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$STELLAR_SECRET" \
  --network "$NETWORK" \
  -- release_key \
  --author "$AUTHOR" \
  --asset_hash "$ASSET_HASH" \
  --buyer "$BUYER" \
  --wrapped_key "$WRAPPED_KEY"
