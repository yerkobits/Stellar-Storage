use soroban_sdk::{
    testutils::{Address as _, AuthorizedFunction, AuthorizedInvocation, Ledger, LedgerInfo},
    token, Address, Bytes, BytesN, Env, String,
};
use stellar_storage_contracts::{StorageError, StellarStorageContract, StellarStorageContractClient};

fn create_stellar_asset_contract(e: &Env) -> token::StellarAssetClient<'_> {
    token::StellarAssetClient::new(e, &e.register_stellar_asset_contract_v2(e.current_contract_address()))
}

fn create_contract(e: &Env) -> StellarStorageContractClient<'_> {
    StellarStorageContractClient::new(e, &e.register_contract(None, StellarStorageContract))
}

#[test]
fn test_initialize() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);

    let res = contract.try_initialize(&admin, &xlm_sac.address, &Some(100));
    assert!(res.is_ok());
}

#[test]
fn test_initialize_already_initialized() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));
    let res = contract.try_initialize(&admin, &xlm_sac.address, &Some(100));
    assert_eq!(res, Err(Ok(StorageError::AlreadyInitialized)));
}

#[test]
fn test_register_asset() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128; // 0.01 XLM
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    let res = contract.try_register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);
    assert!(res.is_ok());

    let asset = contract.get_asset(&asset_hash).unwrap();
    assert_eq!(asset.author, author);
    assert_eq!(asset.asset_hash, asset_hash);
    assert_eq!(asset.key_commitment, key_commitment);
    assert_eq!(asset.price_xlm, price_xlm);
    assert_eq!(asset.content_uri, content_uri);
    assert_eq!(asset.active, true);
    assert_eq!(asset.total_sales, 0);
}

#[test]
fn test_register_asset_duplicate() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128;
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    contract.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);
    let res = contract.try_register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);
    assert_eq!(res, Err(Ok(StorageError::AssetAlreadyExists)));
}

#[test]
fn test_set_asset_status() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128;
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    contract.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);

    // Deactivate asset
    contract.set_asset_status(&author, &asset_hash, &false, &None);
    let asset = contract.get_asset(&asset_hash).unwrap();
    assert_eq!(asset.active, false);
    assert_eq!(asset.price_xlm, price_xlm);

    // Reactivate with new price
    let new_price = 2_000_000i128;
    contract.set_asset_status(&author, &asset_hash, &true, &Some(new_price));
    let asset = contract.get_asset(&asset_hash).unwrap();
    assert_eq!(asset.active, true);
    assert_eq!(asset.price_xlm, new_price);
}

#[test]
fn test_set_asset_status_unauthorized() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);
    let other = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128;
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    contract.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);

    let res = contract.try_set_asset_status(&other, &asset_hash, &false, &None);
    assert_eq!(res, Err(Ok(StorageError::Unauthorized)));
}

#[test]
fn test_request_access() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);
    let buyer = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128;
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    contract.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);

    // Mint XLM to buyer
    let buyer_balance_before = xlm_sac.balance(&buyer);
    xlm_sac.mint(&buyer, &10_000_000);

    let buyer_pubkey = BytesN::from_array(&env, &[3u8; 32]);

    let res = contract.try_request_access(&buyer, &asset_hash, &buyer_pubkey);
    assert!(res.is_ok());

    let access = contract.get_access(&asset_hash, &buyer).unwrap();
    assert_eq!(access.buyer, buyer);
    assert_eq!(access.asset_hash, asset_hash);
    assert_eq!(access.buyer_pubkey, buyer_pubkey);
    assert_eq!(access.escrowed_xlm, price_xlm);
    assert_eq!(access.status, stellar_storage_contracts::AccessStatus::Escrowed);
    assert_eq!(access.wrapped_key.len(), 0);

    // Check asset total_sales incremented
    let asset = contract.get_asset(&asset_hash).unwrap();
    assert_eq!(asset.total_sales, 1);
}

#[test]
fn test_request_access_inactive_asset() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);
    let buyer = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128;
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    contract.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);
    contract.set_asset_status(&author, &asset_hash, &false, &None);

    xlm_sac.mint(&buyer, &10_000_000);

    let buyer_pubkey = BytesN::from_array(&env, &[3u8; 32]);
    let res = contract.try_request_access(&buyer, &asset_hash, &buyer_pubkey);
    assert_eq!(res, Err(Ok(StorageError::AssetInactive)));
}

#[test]
fn test_request_access_duplicate() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);
    let buyer = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128;
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    contract.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);
    xlm_sac.mint(&buyer, &10_000_000);

    let buyer_pubkey = BytesN::from_array(&env, &[3u8; 32]);
    contract.request_access(&buyer, &asset_hash, &buyer_pubkey);

    let res = contract.try_request_access(&buyer, &asset_hash, &buyer_pubkey);
    assert_eq!(res, Err(Ok(StorageError::AccessAlreadyRequested)));
}

#[test]
fn test_release_key() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);
    let buyer = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128;
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    contract.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);
    xlm_sac.mint(&buyer, &10_000_000);

    let buyer_pubkey = BytesN::from_array(&env, &[3u8; 32]);
    contract.request_access(&buyer, &asset_hash, &buyer_pubkey);

    let wrapped_key = Bytes::from_slice(&env, &[4u8; 64]);
    let author_balance_before = xlm_sac.balance(&author);
    let contract_balance_before = xlm_sac.balance(&env.current_contract_address());

    let res = contract.try_release_key(&author, &asset_hash, &buyer, &wrapped_key);
    assert!(res.is_ok());

    let access = contract.get_access(&asset_hash, &buyer).unwrap();
    assert_eq!(access.status, stellar_storage_contracts::AccessStatus::Released);
    assert_eq!(access.wrapped_key, wrapped_key);

    // Check payment transferred to author
    let author_balance_after = xlm_sac.balance(&author);
    assert_eq!(author_balance_after - author_balance_before, price_xlm);

    // Check contract balance decreased
    let contract_balance_after = xlm_sac.balance(&env.current_contract_address());
    assert_eq!(contract_balance_before - contract_balance_after, price_xlm);
}

#[test]
fn test_release_key_unauthorized() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);
    let buyer = Address::generate(&env);
    let other = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128;
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    contract.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);
    xlm_sac.mint(&buyer, &10_000_000);

    let buyer_pubkey = BytesN::from_array(&env, &[3u8; 32]);
    contract.request_access(&buyer, &asset_hash, &buyer_pubkey);

    let wrapped_key = Bytes::from_slice(&env, &[4u8; 64]);
    let res = contract.try_release_key(&other, &asset_hash, &buyer, &wrapped_key);
    assert_eq!(res, Err(Ok(StorageError::Unauthorized)));
}

#[test]
fn test_release_key_invalid_state() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);
    let buyer = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128;
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    contract.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);
    xlm_sac.mint(&buyer, &10_000_000);

    let buyer_pubkey = BytesN::from_array(&env, &[3u8; 32]);
    contract.request_access(&buyer, &asset_hash, &buyer_pubkey);

    // Already released
    let wrapped_key = Bytes::from_slice(&env, &[4u8; 64]);
    contract.release_key(&author, &asset_hash, &buyer, &wrapped_key);

    let res = contract.try_release_key(&author, &asset_hash, &buyer, &wrapped_key);
    assert_eq!(res, Err(Ok(StorageError::InvalidAccessState)));
}

#[test]
fn test_refund_expired() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);
    let buyer = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128;
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    contract.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);
    xlm_sac.mint(&buyer, &10_000_000);

    let buyer_pubkey = BytesN::from_array(&env, &[3u8; 32]);
    contract.request_access(&buyer, &asset_hash, &buyer_pubkey);

    let buyer_balance_before = xlm_sac.balance(&buyer);
    let contract_balance_before = xlm_sac.balance(&env.current_contract_address());

    // Advance ledger past expiry
    let access = contract.get_access(&asset_hash, &buyer).unwrap();
    let expiry = access.expiry_ledger;
    env.ledger().set(LedgerInfo {
        sequence: expiry,
        timestamp: 0,
        protocol_version: 0,
        base_reserve: 0,
        network_id: Default::default(),
    });

    let res = contract.try_refund_expired(&buyer, &asset_hash);
    assert!(res.is_ok());

    let access = contract.get_access(&asset_hash, &buyer).unwrap();
    assert_eq!(access.status, stellar_storage_contracts::AccessStatus::Refunded);

    // Check refund transferred to buyer
    let buyer_balance_after = xlm_sac.balance(&buyer);
    assert_eq!(buyer_balance_after - buyer_balance_before, price_xlm);

    // Check contract balance decreased
    let contract_balance_after = xlm_sac.balance(&env.current_contract_address());
    assert_eq!(contract_balance_before - contract_balance_after, price_xlm);
}

#[test]
fn test_refund_expired_timeout_not_reached() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);
    let buyer = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128;
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    contract.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);
    xlm_sac.mint(&buyer, &10_000_000);

    let buyer_pubkey = BytesN::from_array(&env, &[3u8; 32]);
    contract.request_access(&buyer, &asset_hash, &buyer_pubkey);

    let res = contract.try_refund_expired(&buyer, &asset_hash);
    assert_eq!(res, Err(Ok(StorageError::TimeoutNotReached)));
}

#[test]
fn test_refund_expired_invalid_state() {
    let env = Env::default();
    env.mock_all_auths();

    let contract = create_contract(&env);
    let xlm_sac = create_stellar_asset_contract(&env);
    let admin = Address::generate(&env);
    let author = Address::generate(&env);
    let buyer = Address::generate(&env);

    contract.initialize(&admin, &xlm_sac.address, &Some(100));

    let asset_hash = BytesN::from_array(&env, &[1u8; 32]);
    let key_commitment = BytesN::from_array(&env, &[2u8; 32]);
    let price_xlm = 1_000_000i128;
    let content_uri = String::from_str(&env, "ipfs://QmTest123");

    contract.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &content_uri);
    xlm_sac.mint(&buyer, &10_000_000);

    let buyer_pubkey = BytesN::from_array(&env, &[3u8; 32]);
    contract.request_access(&buyer, &asset_hash, &buyer_pubkey);

    // Release key first
    let wrapped_key = Bytes::from_slice(&env, &[4u8; 64]);
    contract.release_key(&author, &asset_hash, &buyer, &wrapped_key);

    // Advance ledger past expiry
    let access = contract.get_access(&asset_hash, &buyer).unwrap();
    let expiry = access.expiry_ledger;
    env.ledger().set(LedgerInfo {
        sequence: expiry,
        timestamp: 0,
        protocol_version: 0,
        base_reserve: 0,
        network_id: Default::default(),
    });

    let res = contract.try_refund_expired(&buyer, &asset_hash);
    assert_eq!(res, Err(Ok(StorageError::InvalidAccessState)));
}
