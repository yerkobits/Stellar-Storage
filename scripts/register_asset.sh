#!/usr/bin/env bash
set -euo pipefail

: "${CONTRACT_ID:?set CONTRACT_ID}"
: "${STELLAR_SECRET:?set STELLAR_SECRET}"
: "${AUTHOR:?set AUTHOR (G...)}"
: "${ASSET_HASH:?set ASSET_HASH (64 hex)}"
: "${KEY_COMMITMENT:?set KEY_COMMITMENT (64 hex)}"

PRICE_XLM="${PRICE_XLM:-0}"
CONTENT_URI="${CONTENT_URI:-p2p://$ASSET_HASH}"
NETWORK="${NETWORK:-testnet}"

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$STELLAR_SECRET" \
  --network "$NETWORK" \
  -- register_asset \
  --author "$AUTHOR" \
  --asset_hash "$ASSET_HASH" \
  --key_commitment "$KEY_COMMITMENT" \
  --price_xlm "$PRICE_XLM" \
  --content_uri "$CONTENT_URI"
