#!/usr/bin/env bash
set -euo pipefail
cd ~/Stellar-Storage/backend
if [ ! -f package.json ]; then
  echo '{}' > package.json
fi
node -e "const fs=require('fs'); const p=JSON.parse(fs.readFileSync('package.json')); p.type='commonjs'; fs.writeFileSync('package.json', JSON.stringify(p,null,2));"
