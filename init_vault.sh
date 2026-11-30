#!/bin/bash
# Crear estructura de directorios
mkdir -p src

# Crear Cargo.toml base para un contrato Soroban
cat << 'TOML' > Cargo.toml
[package]
name = "stellar-vault"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
soroban-sdk = "22.0.0"

[dev-dependencies]
soroban-sdk = { version = "22.0.0", features = ["testutils"] }
TOML

# Crear esqueleto de contrato en src/lib.rs
cat << 'RUST' > src/lib.rs
#![no_std]
use soroban_sdk::{contract, contractimpl};

#[contract]
pub struct StellarVault;

#[contractimpl]
impl StellarVault {
    // Aquí implementaremos la lógica para manejar depósitos/retiros en XLM
    pub fn hello() {
        // Placeholder
    }
}
RUST

echo "Proyecto inicializado en ./src/lib.rs y ./Cargo.toml"
