const express = require('express');
const cors = require('cors');
const path = require('path');
const StellarSdk = require('@stellar/stellar-sdk');
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const { verifyTransaction } = require('./stellarService.js');

const uploadDir = path.join(__dirname, 'uploads');
const dbPath = path.join(__dirname, 'metadata.json');
const staticPath = path.join(__dirname, '../frontend/dist');

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

const app = express();
const PORT = 6000;

app.use(cors());
app.use(express.json());

// Servir la build de Vite (frontend/dist)
app.use(express.static(staticPath));

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'Server is running' });
});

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

// Catch-all para SPA (Single Page Application) con fallback de emergencia
app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
        return next();
    }
    const indexPath = path.join(staticPath, 'index.html');
    if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
    } else {
        res.send(`<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Stellar_Storage - Desplegado</title>
    <style>
        body { font-family: monospace; background: #030712; color: #f3f4f6; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
        .card { background: #111827; border: 1px solid #10b981; padding: 2rem; border-radius: 8px; max-width: 600px; box-shadow: 0 4px 20px rgba(16, 185, 129, 0.2); }
        h1 { color: #34d399; margin-top: 0; }
        code { background: #1f2937; padding: 2px 6px; border-radius: 4px; color: #6ee7b7; }
    </style>
</head>
<body>
    <div class="card">
        <h1>🛡️ Stellar_Storage Activo</h1>
        <p>El servidor backend está corriendo correctamente en el puerto <strong>6000</strong>.</p>
        <p>Para ver la interfaz gráfica completa (frontend), ejecuta el siguiente comando en la carpeta <code>frontend</code> de tu servidor:</p>
        <pre><code>npm run build</code></pre>
        <p>Luego reinicia el proceso con <code>pm2 restart stellar-storage</code>.</p>
    </div>
</body>
</html>`);
    }
});

app.listen(PORT, '0.0.0.0', () => console.log(`🚀 Servidor en puerto ${PORT}`));
