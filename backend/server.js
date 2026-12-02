import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPath = path.join(__dirname, '../frontend');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(frontendPath));

app.get('/api/get-key/:txHash', async (req, res) => {
    res.json({ status: 'error', message: 'MVP en progreso' });
});

// Lanzamos el servidor y capturamos errores
const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Stellar_Storage corriendo en http://194.233.76.184:${PORT}`);
    console.log(`📂 Sirviendo frontend desde: ${frontendPath}`);
});

server.on('error', (e) => {
    if (e.code === 'EADDRINUSE') {
        console.error(`❌ ERROR: El puerto ${PORT} ya está en uso.`);
    } else {
        console.error('❌ ERROR inesperado:', e);
    }
});
