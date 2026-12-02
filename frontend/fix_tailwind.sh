#!/bin/bash
echo "Limpiando node_modules y reinstalando dependencias..."
rm -rf node_modules package-lock.json
npm install
echo "Instalando Tailwind y configurando..."
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
echo "Tailwind debería estar inicializado ahora."
