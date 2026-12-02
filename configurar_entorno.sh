#!/bin/bash
echo "Configurando red a testnet..."
stellar network use testnet
echo "Configurando identidad a mi_identidad..."
stellar keys use mi_identidad
echo "Configuración finalizada."
