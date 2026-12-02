#!/bin/bash
echo "--- Configuración Activa ---"
stellar network show
stellar keys show
echo ""
echo "--- Saldo de mi_identidad en Testnet ---"
stellar keys balance mi_identidad --network testnet
