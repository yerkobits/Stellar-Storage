#!/usr/bin/env bash
cd /root/Stellar-Storage

# 1. Crear carpeta de utilidades/debug
mkdir -p scripts

# 2. Mover scripts y backups (excluyendo archivos esenciales)
mv *.sh scripts/
mv *.bak scripts/ 2>/dev/null

# 3. Crear o actualizar .gitignore
echo "scripts/" > .gitignore
echo "*.bak" >> .gitignore
echo "target/" >> .gitignore

# 4. Remover los archivos del index de Git (sin borrarlos del disco)
git rm --cached *.sh 2>/dev/null
git rm --cached *.bak 2>/dev/null

# 5. Agregar el .gitignore al repositorio
git add .gitignore

# 6. Crear el commit de limpieza
git commit -m "chore: move debug scripts to folder and update .gitignore

Co-authored-by: Chatbox <chatbox@chatboxai.com>"

echo "✅ Limpieza completada. Git configurado."
