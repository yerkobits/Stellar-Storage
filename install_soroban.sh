#!/bin/bash
echo "--- Instalando Soroban CLI ---"
cargo install --locked soroban-cli
echo "--- Verificando instalación ---"
soroban --version
