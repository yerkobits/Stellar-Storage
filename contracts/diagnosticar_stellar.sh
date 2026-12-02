#!/bin/bash
echo "--- Diagnóstico de Stellar CLI ---"
if command -v stellar &> /dev/null; then
    echo "✅ Stellar CLI encontrado en: $(which stellar)"
    echo "Versión: $(stellar --version)"
else
    echo "❌ Error: 'stellar' no está en el PATH."
    echo "Por favor, verifica si has instalado el SDK de Stellar correctamente."
fi
