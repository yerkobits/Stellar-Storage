#![no_std]
 
    contract, contracterror, contractimpl, contracttype, token, Address, Bytes,
    BytesN, Env, String,
};

/// Default timeout in ledgers before an unfulfilled escrow can be refunded (~24h at ~5s/ledger)
pub const DEFAULT_RELEASE_TIMEOUT_LEDGERS: u32 = 17_280;

// --- Contract Events ---

#[derive(Clone, Debug, Eq, PartialEq)]#[contracttype]
pub struct AssetRegistered {
    pub asset_hash: BytesN<32>,
    pub author: Address,
    pub key_commitment: BytesN<32>,
    pub price_xlm: i128,
}

#[derive(Clone, Debug, Eq, PartialEq)]#[contracttype]
pub struct AccessRequested {
    pub asset_hash: BytesN<32>,
    pub buyer: Address,
    pub buyer_pubkey: BytesN<32>,
    pub price_xlm: i128,
    pub expiry_ledger: u32,
}

#[derive(Clone, Debug, Eq, PartialEq)]#[contracttype]
pub struct KeyReleased {
    pub asset_hash: BytesN<32>,
    pub buyer: Address,
    pub wrapped_key: Bytes,
}

#[derive(Clone, Debug, Eq, PartialEq)]#[contracttype]
pub struct EscrowRefunded {
    pub asset_hash: BytesN<32>,
    pub buyer: Address,
    pub amount: i128,
}

// --- Errors ---

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum StorageError {
    AlreadyInitialized = 1,
    NotInitialized = 2,
    AssetAlreadyExists = 3,
    AssetNotFound = 4,
    AssetInactive = 5,
    InvalidPrice = 6,
    AccessAlreadyRequested = 7,
    AccessNotFound = 8,
    InvalidAccessState = 9,
    TimeoutNotReached = 10,
    Unauthorized = 11,
}

// --- Data Types ---

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum AccessStatus {
    Escrowed = 0,
    Released = 1,
    Refunded = 2,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct AssetRecord {
    pub author: Address,
    pub asset_hash: BytesN<32>,
    pub key_commitment: BytesN<32>,
    pub price_xlm: i128,
    pub content_uri: String,
    pub active: bool,
    pub total_sales: u32,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct AccessRecord {
    pub buyer: Address,
    pub asset_hash: BytesN<32>,
    pub buyer_pubkey: BytesN<32>,
    pub escrowed_xlm: i128,
    pub expiry_ledger: u32,
    pub status: AccessStatus,
    pub wrapped_key: Bytes,
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Admin,
    XlmToken,
    TimeoutLedgers,
    Asset(BytesN<32>),
    Access(BytesN<32>, Address),
}

// --- Contract ---

#[contract]
pub struct StellarStorageContract;

#[contractimpl]
impl StellarStorageContract {
    /// Initializes the contract with an admin address and the native XLM Stellar Asset Contract (SAC) address.
    pub fn initialize(
        env: Env,
        admin: Address,
        xlm_token: Address,
        timeout_ledgers: Option<u32>,
    ) -> Result<(), StorageError> {
        if env.storage().instance().has(&DataKey::Admin) {
            return Err(StorageError::AlreadyInitialized);
        }
        admin.require_auth();
        let timeout = timeout_ledgers.unwrap_or(DEFAULT_RELEASE_TIMEOUT_LEDGERS);
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::XlmToken, &xlm_token);
        env.storage()
            .instance()
            .set(&DataKey::TimeoutLedgers, &timeout);
        Ok(())
    }

    /// Registers an encrypted asset on-chain with its SHA-256 hash, key commitment SHA-256(K_AES),
    /// native XLM price (in stroops), and off-chain encrypted blob URI.
    pub fn register_asset(
        env: Env,
        author: Address,
        asset_hash: BytesN<32>,
        key_commitment: BytesN<32>,
        price_xlm: i128,
        content_uri: String,
    ) -> Result<(), StorageError> {
        author.require_auth();
        if price_xlm < 0 {
            return Err(StorageError::InvalidPrice);
        }
        let key = DataKey::Asset(asset_hash.clone());
        if env.storage().persistent().has(&key) {
            return Err(StorageError::AssetAlreadyExists);
        }
        let record = AssetRecord {
            author: author.clone(),
            asset_hash: asset_hash.clone(),
            key_commitment: key_commitment.clone(),
            price_xlm,
            content_uri,
            active: true,
            total_sales: 0,
        };
        env.storage().persistent().set(&key, &record);

        env.events().publish((AssetRegistered { 
            asset_hash: asset_hash.clone(),
            author: author.clone(),
            key_commitment: key_commitment.clone(),
            price_xlm, },), ());
        Ok(())
    }

    /// Updates an asset's active status or price (author only).
    pub fn set_asset_status(
        env: Env,
        author: Address,
        asset_hash: BytesN<32>,
        active: bool,
        new_price_xlm: Option<i128>,
    ) -> Result<(), StorageError> {
        author.require_auth();
        let key = DataKey::Asset(asset_hash.clone());
        let mut record: AssetRecord = env
            .storage()
            .persistent()
            .get(&key)
            .ok_or(StorageError::AssetNotFound)?;
        if record.author != author {
            return Err(StorageError::Unauthorized);
        }
        if let Some(price) = new_price_xlm {
            if price < 0 {
                return Err(StorageError::InvalidPrice);
            }
            record.price_xlm = price;
        }
        record.active = active;
        env.storage().persistent().set(&key, &record);
        Ok(())
    }

    /// Buyer escrows XLM in the contract and submits their ephemeral X25519 public key
    /// to request encrypted key delivery.
    pub fn request_access(
        env: Env,
        buyer: Address,
        asset_hash: BytesN<32>,
        buyer_pubkey: BytesN<32>,
    ) -> Result<(), StorageError> {
        buyer.require_auth();

        let xlm_token: Address = env
            .storage()
            .instance()
            .get(&DataKey::XlmToken)
            .ok_or(StorageError::NotInitialized)?;

        let timeout_ledgers: u32 = env
            .storage()
            .instance()
            .get(&DataKey::TimeoutLedgers)
            .unwrap_or(DEFAULT_RELEASE_TIMEOUT_LEDGERS);

        let asset_key = DataKey::Asset(asset_hash.clone());
        let mut asset: AssetRecord = env
            .storage()
            .persistent()
            .get(&asset_key)
            .ok_or(StorageError::AssetNotFound)?;

        if !asset.active {
            return Err(StorageError::AssetInactive);
        }

        let access_key = DataKey::Access(asset_hash.clone(), buyer.clone());
        if env.storage().persistent().has(&access_key) {
            return Err(StorageError::AccessAlreadyRequested);
        }

        let token_client = token::TokenClient::new(&env, &xlm_token);
        let current_ledger = env.ledger().sequence();
        let expiry_ledger = current_ledger + timeout_ledgers;

        // Escrow XLM from buyer to contract
        token_client.transfer(&buyer, &env.current_contract_address(), &asset.price_xlm);

        let access = AccessRecord {
            buyer: buyer.clone(),
            asset_hash: asset_hash.clone(),
            buyer_pubkey: buyer_pubkey.clone(),
            escrowed_xlm: asset.price_xlm,
            expiry_ledger,
            status: AccessStatus::Escrowed,
            wrapped_key: Bytes::new(&env),
        };

        env.storage().persistent().set(&access_key, &access);
        asset.total_sales += 1;
        env.storage().persistent().set(&asset_key, &asset);

        env.events().publish((AccessRequested { 
            asset_hash: asset_hash.clone(),
            buyer: buyer.clone(),
            buyer_pubkey: buyer_pubkey.clone(),
            price_xlm: asset.price_xlm,
            expiry_ledger, },), ());
        Ok(())
    }

    /// Author releases the wrapped decryption key to the buyer atomically with payment release.
    pub fn release_key(
        env: Env,
        author: Address,
        asset_hash: BytesN<32>,
        buyer: Address,
        wrapped_key: Bytes,
    ) -> Result<(), StorageError> {
        author.require_auth();

        let xlm_token: Address = env
            .storage()
            .instance()
            .get(&DataKey::XlmToken)
            .ok_or(StorageError::NotInitialized)?;

        let asset_key = DataKey::Asset(asset_hash.clone());
        let asset: AssetRecord = env
            .storage()
            .persistent()
            .get(&asset_key)
            .ok_or(StorageError::AssetNotFound)?;

        if asset.author != author {
            return Err(StorageError::Unauthorized);
        }

        let access_key = DataKey::Access(asset_hash.clone(), buyer.clone());
        let mut access: AccessRecord = env
            .storage()
            .persistent()
            .get(&access_key)
            .ok_or(StorageError::AccessNotFound)?;

        if access.status != AccessStatus::Escrowed {
            return Err(StorageError::InvalidAccessState);
        }

        let token_client = token::TokenClient::new(&env, &xlm_token);
        // Transfer escrowed XLM from contract to author
        token_client.transfer(&env.current_contract_address(), &asset.author, &access.escrowed_xlm);

        access.status = AccessStatus::Released;
        access.wrapped_key = wrapped_key.clone();
        env.storage().persistent().set(&access_key, &access);

        env.events().publish((KeyReleased { 
            asset_hash: asset_hash.clone(),
            buyer: buyer.clone(),
            wrapped_key, },), ());
        Ok(())
    }

    /// Refund buyer if author hasn't released key before timeout.
    pub fn refund_expired(
        env: Env,
        buyer: Address,
        asset_hash: BytesN<32>,
    ) -> Result<(), StorageError> {
        let xlm_token: Address = env
            .storage()
            .instance()
            .get(&DataKey::XlmToken)
            .ok_or(StorageError::NotInitialized)?;

        let access_key = DataKey::Access(asset_hash.clone(), buyer.clone());
        let mut access: AccessRecord = env
            .storage()
            .persistent()
            .get(&access_key)
            .ok_or(StorageError::AccessNotFound)?;

        if access.status != AccessStatus::Escrowed {
            return Err(StorageError::InvalidAccessState);
        }

        let current_ledger = env.ledger().sequence();
        if current_ledger < access.expiry_ledger {
            return Err(StorageError::TimeoutNotReached);
        }

        let token_client = token::TokenClient::new(&env, &xlm_token);
        // Refund escrowed XLM to buyer
        token_client.transfer(&env.current_contract_address(), &buyer, &access.escrowed_xlm);

        access.status = AccessStatus::Refunded;
        env.storage().persistent().set(&access_key, &access);

        env.events().publish((EscrowRefunded { 
            asset_hash: asset_hash.clone(),
            buyer: buyer.clone(),
            amount: access.escrowed_xlm, },), ());
        Ok(())
    }

    /// Getters
    pub fn get_asset(env: Env, asset_hash: BytesN<32>) -> Option<AssetRecord> {
        let key = DataKey::Asset(asset_hash);
        env.storage().persistent().get(&key)
    }

    pub fn get_access(env: Env, asset_hash: BytesN<32>, buyer: Address) -> Option<AccessRecord> {
        let key = DataKey::Access(asset_hash, buyer);
        env.storage().persistent().get(&key)
    }

    pub fn get_admin(env: Env) -> Option<Address> {
        env.storage().instance().get(&DataKey::Admin)
    }

    pub fn get_xlm_token(env: Env) -> Option<Address> {
        env.storage().instance().get(&DataKey::XlmToken)
    }

    pub fn get_timeout_ledgers(env: Env) -> u32 {
        env.storage()
            .instance()
            .get(&DataKey::TimeoutLedgers)
            .unwrap_or(DEFAULT_RELEASE_TIMEOUT_LEDGERS)
    }
}

#[cfg(test)]
mod test;
