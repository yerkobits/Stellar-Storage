#!/usr/bin/env bash
cd /root/Stellar-Storage
# Elimina 'Symbol,' de la línea 2
sed -i 's/use soroban_sdk::{Symbol,//' src/lib.rs
# Opcional: Si la línea quedó vacía o mal formada, puedes ajustarla.
# Verificamos si hay espacios extra al inicio
sed -i 's/use soroban_sdk::{                BytesN/use soroban_sdk::{BytesN/' src/lib.rs
echo "✅ Código limpio."
