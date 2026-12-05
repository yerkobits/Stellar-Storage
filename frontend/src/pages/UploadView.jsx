import React, { useState } from 'react';
import { sorobanService } from '../services/sorobanService';

const UploadView = () => {
  const [file, setFile] = useState(null);
  const [price, setPrice] = useState('15');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleEncryptAndRegister = async () => {
    if (!file) {
      alert("Por favor selecciona un archivo primero.");
      return;
    }

    try {
      setIsProcessing(true);
      const authorPubkey = await sorobanService.getPublicKey();

      // Simulación de cifrado (implementar lógica real de AES-GCM)
      const secretKey = window.crypto.getRandomValues(new Uint8Array(32));
      const encrypted = await sorobanService.encryptFile(file, secretKey);

      // Registrar en Soroban
      const result = await sorobanService.registerAssetOnChain(
        authorPubkey,
        encrypted.assetHashHex,
        encrypted.assetHashHex, // Usando hash como commitment temporal
        parseFloat(price),
        "ipfs://dummy-cid-placeholder" // URI de P2P
      );

      // Usando concatenación simple para evitar problemas de codificación en el build
      alert('Archivo registrado con exito! Tx: ' + result.hash);
    } catch (error) {
      console.error(error);
      alert("Error en el proceso: " + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 font-mono">
      <div className="border-b border-emerald-900/60 pb-3">
        <h2 className="text-lg font-bold text-emerald-400 uppercase tracking-wide">&gt; CIFRAR Y PUBLICAR EN RED P2P</h2>
      </div>

      <div className="sci-folder-card p-6 border-cyan-500/60 space-y-5">
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Precio XLM" className="bg-slate-900 border border-cyan-500 p-2 text-white" />

        <button
          onClick={handleEncryptAndRegister}
          disabled={isProcessing}
          className="w-full py-2.5 bg-cyan-400 text-slate-950 font-bold uppercase rounded-xl"
        >
          {isProcessing ? "Procesando en Soroban..." : "Cifrar y Registrar"}
        </button>
      </div>
    </div>
  );
};
export default UploadView;
