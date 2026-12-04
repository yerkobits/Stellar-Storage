echo "=== 1. Inspeccionando index.html actual del frontend ==="
cat ~/Stellar-Storage/frontend/index.html

echo "=== 2. Reemplazando index.html por el formato estándar de Vite para React ==="
cat << 'INNER_HTML' > ~/Stellar-Storage/frontend/index.html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Stellar_Storage - Bóveda Descentralizada</title>
  </head>
  <body class="bg-slate-950 text-slate-100">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
INNER_HTML

echo "=== 3. Verificando si existe src/main.jsx o src/main.tsx ==="
ls -la ~/Stellar-Storage/frontend/src

echo "=== 4. Recompilando con Vite ==="
cd ~/Stellar-Storage/frontend
npm run build

echo "=== 5. Contenido de dist tras build correcto ==="
ls -la ~/Stellar-Storage/frontend/dist
ls -la ~/Stellar-Storage/frontend/dist/assets
