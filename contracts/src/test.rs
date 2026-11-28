#![cfg(test)]

use super::*;
use soroban_sdk::testutils::{Address as _, Ledger};
use soroban_sdk::token::{Client as TokenClient, StellarAssetClient};
use soroban_sdk::{Bytes, BytesN, Env, String};

fn setup_env() -> (
    Env,
    StellarStorageContractClient<'static>,
    Address,
    StellarAssetClient<'static>,
    TokenClient<'static>,
) {
    let env = Env::default();
    env.mock_all_auths();

    let xlm_admin = Address::generate(&env);
    let sac = env.register_stellar_asset_contract_v2(xlm_admin);
    let xlm_addr = sac.address();
    let xlm_sac = StellarAssetClient::new(&env, &xlm_addr);
    let xlm_client = TokenClient::new(&env, &xlm_addr);

    let contract_id = env.register(StellarStorageContract, ());
    let client = StellarStorageContractClient::new(&env, &contract_id);

    let contract_admin = Address::generate(&env);
    client.initialize(&contract_admin, &xlm_addr, &Some(100));

    (env, client, contract_id, xlm_sac, xlm_client)
}

// --- Flujos Principales ---

#[test]
fn test_register_escrow_and_atomic_key_release() {
    let (env, client, contract_id, xlm_sac, xlm_client) = setup_env();

    let author = Address::generate(&env);
    let buyer = Address::generate(&env);
    xlm_sac.mint(&buyer, &500_000_000);

    let asset_hash = BytesN::from_array(&env, &[0x11; 32]);
    let key_commitment = BytesN::from_array(&env, &[0x22; 32]);
    let price_xlm: i128 = 100_000_000;
    let uri = String::from_str(&env, "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi");

    client.register_asset(&author, &asset_hash, &key_commitment, &price_xlm, &uri);

    let buyer_pubkey = BytesN::from_array(&env, &[0x33; 32]);
    client.request_access(&buyer, &asset_hash, &buyer_pubkey);

    let wrapped_key = Bytes::from_slice(&env, b"x25519_ephem_pub+nonce+ciphertext");
    client.release_key(&author, &asset_hash, &buyer, &wrapped_key);

    assert_eq!(xlm_client.balance(&contract_id), 0);
    assert_eq!(xlm_client.balance(&author), 100_000_000);
}

#[test]
fn test_escrow_refund_after_timeout() {
    let (env, client, contract_id, xlm_sac, xlm_client) = setup_env();

    let author = Address::generate(&env);
    let buyer = Address::generate(&env);
    xlm_sac.mint(&buyer, &200_000_000);

    let asset_hash = BytesN::from_array(&env, &[0xAA; 32]);
    let key_commitment = BytesN::from_array(&env, &[0xBB; 32]);
    let uri = String::from_str(&env, "ipfs://QmTestTimeoutAsset");

    client.register_asset(&author, &asset_hash, &key_commitment, &150_000_000, &uri);

    let buyer_pubkey = BytesN::from_array(&env, &[0xCC; 32]);
    client.request_access(&buyer, &asset_hash, &buyer_pubkey);
    
    env.ledger().with_mut(|li| { li.sequence_number += 105; });

    client.refund_expired(&buyer, &asset_hash);
    assert_eq!(xlm_client.balance(&buyer), 200_000_000);
    assert_eq!(xlm_client.balance(&contract_id), 0);
}

// --- Casos de Borde (Uso de .into() para comparar errores correctamente) ---

#[test]
fn test_double_initialization_fails() {
    let (env, client, _contract_id, xlm_sac, _xlm_client) = setup_env();
    let admin = Address::generate(&env);
    
    let res = client.try_initialize(&admin, &xlm_sac.address, &Some(100));
    assert!(res.is_err());
}

#[test]
fn test_register_duplicate_asset_fails() {
    let (env, client, _contract_id, _xlm_sac, _xlm_client) = setup_env();
    let author = Address::generate(&env);
    let asset_hash = BytesN::from_array(&env, &[0x11; 32]);
    let uri = String::from_str(&env, "uri");

    client.register_asset(&author, &asset_hash, &BytesN::from_array(&env, &[0; 32]), &100, &uri);
    
    let res = client.try_register_asset(&author, &asset_hash, &BytesN::from_array(&env, &[0; 32]), &200, &uri);
    assert!(res.is_err());
}

#[test]
fn test_request_inactive_asset_fails() {
    let (env, client, _contract_id, xlm_sac, _xlm_client) = setup_env();
    let author = Address::generate(&env);
    let buyer = Address::generate(&env);
    xlm_sac.mint(&buyer, &100);

    let asset_hash = BytesN::from_array(&env, &[0x11; 32]);
    client.register_asset(&author, &asset_hash, &BytesN::from_array(&env, &[0; 32]), &100, &String::from_str(&env, "uri"));
    
    // Set inactive
    client.set_asset_status(&author, &asset_hash, &false, &None);

    let res = client.try_request_access(&buyer, &asset_hash, &BytesN::from_array(&env, &[0; 32]));
    assert!(res.is_err());
}

#[test]
fn test_unauthorized_status_change_fails() {
    let (env, client, _contract_id, _xlm_sac, _xlm_client) = setup_env();
    let author = Address::generate(&env);
    let attacker = Address::generate(&env);
    let asset_hash = BytesN::from_array(&env, &[0x11; 32]);

    client.register_asset(&author, &asset_hash, &BytesN::from_array(&env, &[0; 32]), &100, &String::from_str(&env, "uri"));
    
    let res = client.try_set_asset_status(&attacker, &asset_hash, &false, &None);
    assert!(res.is_err());
}
