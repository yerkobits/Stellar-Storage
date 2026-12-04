echo "=== 1. Actualizando backend/server.js para servir ../frontend/dist ==="
cat << 'INNER_SERVER' > ~/Stellar-Storage/backend/server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
const StellarSdk = require('stellar-sdk');
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const { verifyTransaction } = require('./stellarService.js');

const uploadDir = path.join(__dirname, 'uploads');
const dbPath = path.join(__dirname, 'metadata.json');

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Servir la nueva build de Vite (frontend/dist)
app.use(express.static(path.join(__dirname, '../frontend/dist')));

app.post('/api/upload', upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).send('No se subió archivo');

    const fileBuffer = fs.readFileSync(req.file.path);
    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    const secretKey = crypto.randomBytes(16).toString('hex');

    const meta = { id: hash, originalName: req.file.originalname, path: req.file.path, date: new Date(), secretKey };

    let db = [];
    if (fs.existsSync(dbPath)) db = JSON.parse(fs.readFileSync(dbPath));
    db.push(meta);
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

    res.json({ message: 'Archivo subido', fileHash: hash });
});

app.get('/api/get-key/:txHash', async (req, res) => {
    const { txHash } = req.params;
    const { fileHash, amount } = req.query;

    if (!fileHash) return res.status(400).json({ status: 'error', message: 'Falta fileHash' });

    const result = await verifyTransaction(txHash, amount || '0.1');
    if (!result.valid) return res.status(400).json({ status: 'error', message: result.message });

    const db = JSON.parse(fs.readFileSync(dbPath));
    const fileMeta = db.find(item => item.id === fileHash);

    if (!fileMeta) return res.status(404).json({ status: 'error', message: 'Archivo no encontrado' });

    res.json({ status: 'success', key: fileMeta.secretKey });
});

app.listen(PORT, '0.0.0.0', () => console.log(`🚀 Servidor en puerto ${PORT}`));
INNER_SERVER

echo "=== 2. Reiniciando servicio en PM2 (id 4) ==="
pm2 restart 4
pm2 status

echo "=== ¡Listo! Ya puedes recargar http://194.233.76.184:5000 en tu navegador (con Ctrl+F5 para limpiar caché) ==="
