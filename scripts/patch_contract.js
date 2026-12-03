'use strict';

const fs = require('fs');
const p = process.argv[2] || 'contracts/src/lib.rs';
let s = fs.readFileSync(p, 'utf8');

if (s.includes('pub fn can_download')) {
  console.log('El contrato ya está parcheado.');
  process.exit(0);
}

const re = /\n}\s*\n\s*#\[cfg\(test\)\]/g;
let m;
let last = null;
while ((m = re.exec(s)) !== null) last = m;

if (!last) {
  console.error('No se encontró el cierre del impl antes de #[cfg(test)].');
  process.exit(1);
}

const insert = `
    /// Returns true if the buyer has a Released access record.
    pub fn can_download(env: Env, asset_hash: BytesN<32>, buyer: Address) -> bool {
        env.storage()
            .persistent()
            .get::<DataKey, AccessRecord>(&DataKey::Access(asset_hash, buyer))
            .map(|access| access.status == AccessStatus::Released)
            .unwrap_or(false)
    }

    /// Returns the asset's key commitment (SHA-256 of the AES key).
    pub fn get_key_commitment(env: Env, asset_hash: BytesN<32>) -> Option<BytesN<32>> {
        env.storage()
            .persistent()
            .get::<DataKey, AssetRecord>(&DataKey::Asset(asset_hash))
            .map(|asset| asset.key_commitment)
    }

    /// Returns the asset's registered author.
    pub fn get_asset_author(env: Env, asset_hash: BytesN<32>) -> Option<Address> {
        env.storage()
            .persistent()
            .get::<DataKey, AssetRecord>(&DataKey::Asset(asset_hash))
            .map(|asset| asset.author)
    }

    /// Returns the buyer's ephemeral X25519 public key for an access request.
    pub fn get_buyer_pubkey(env: Env, asset_hash: BytesN<32>, buyer: Address) -> Option<BytesN<32>> {
        env.storage()
            .persistent()
            .get::<DataKey, AccessRecord>(&DataKey::Access(asset_hash, buyer))
            .map(|access| access.buyer_pubkey)
    }

    /// Returns the wrapped AES key if access has been released.
    pub fn get_wrapped_key(env: Env, asset_hash: BytesN<32>, buyer: Address) -> Option<Bytes> {
        env.storage()
            .persistent()
            .get::<DataKey, AccessRecord>(&DataKey::Access(asset_hash, buyer))
            .filter(|access| access.status == AccessStatus::Released)
            .map(|access| access.wrapped_key)
    }

    /// Returns 0=Escrowed, 1=Released, 2=Refunded, 3=NotFound.
    pub fn get_access_status(env: Env, asset_hash: BytesN<32>, buyer: Address) -> u32 {
        env.storage()
            .persistent()
            .get::<DataKey, AccessRecord>(&DataKey::Access(asset_hash, buyer))
            .map(|access| match access.status {
                AccessStatus::Escrowed => 0,
                AccessStatus::Released => 1,
                AccessStatus::Refunded => 2,
            })
            .unwrap_or(3)
    }
`;

s = s.slice(0, last.index) + insert + s.slice(last.index);
fs.writeFileSync(p, s);
console.log('Contrato parcheado:', p);
