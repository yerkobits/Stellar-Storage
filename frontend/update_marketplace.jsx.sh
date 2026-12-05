#!/bin/bash
set -e

echo "=== 1. Verificando ubicación (ls) ==="
ls -la

echo "=== 2. Generando nuevo Marketplace.jsx ==="
cat << 'NEWFILE' > /tmp/Marketplace_new.jsx
import React, { useState } from 'react';
import { sorobanService } from '../services/sorobanService';

const Marketplace = () => {
  const [items] = useState([
    { id: 1, title: 'Dataset Genética & Modelos Biopunk', author: 'GCP_Lab', price: '25.0', sdoi: 'SS-2026-001', category: 'DATASET', downloads: 142 },
    { id: 2, title: 'Motor de Renderizado Voxel C++ (Source)', author: 'DevStellar', price: '50.0', sdoi: 'SS-2026-002', category: 'CODE', downloads: 89 },
    { id: 3, title: 'Criptografía Post-Cuántica & ZK Guía', author: 'CipherPunk', price: '10.0', sdoi: 'SS-2026-003', category: 'RESEARCH', downloads: 310 },
  ]);

  const [buyerPubkey, setBuyerPubkey] = useState('');
  const [assetHashHex, setAssetHashHex] = useState('');

  const handleBuyItem = async (item) => {
    if (!buyerPubkey || !assetHashHex) {
      alert("Por favor completa los campos de comprador y hash antes de continuar.");
      return;
    }
    try {
      const result = await sorobanService.requestAccess(buyerPubkey, assetHashHex);
      alert(`Éxito en "${item.title}"! Tx: ${result.hash}`);
      // Aquí podrías añadir lógica adicional para liberar la clave al usuario.
    } catch (error) {
      console.error('Error al comprar:', error);
      alert(`Error al comprar "${item.title}": ${error.message}`);
    }
  };

  return (
    <div className="space-y-6 font-mono">
      <div className="flex justify-between items-center border-b border-emerald-900/60 pb-3">
        <div>
          <h2 className="text-lg font-bold text-emerald-400 uppercase tracking-wide">
            > MERCADO DESCENTRALIZADO DE ARCHIVOS
          </h2>
          <p className="text-xs text-emerald-600">
            Archivos protegidos con liberación de clave mediante contratos Soroban.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="sci-folder-card relative p-6 flex flex-col justify-between group"
          >
            {/* Header del archivo */}
            <div
              className="absolute -top-3.5 left-6 bg-slate-900 border-t-2 border-x-2 border-cyan-500/80 px-3 py-0.5 text-[10px] font-mono text-cyan-300 rounded-t-lg"
            >
              [{item.sdoi}]
            </div>

            <div className="mt-2 mb-4 bg-slate-950/95 border border-cyan-500/40 rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] bg-cyan-950 text-cyan-300 px-2 py-0.5 border border-cyan-700">
                  {item.category}
                </span>
                <span className="text-xs text-emerald-400 font-bold">
                  {item.price} XLM
                </span>
              </div>

              <h3 className="text-sm font-bold text-cyan-200 mb-2 leading-snug">
                {item.title}
              </h3>
              <p className="text-xs text-cyan-500/80 mb-2">
                AUTOR: <span className="text-cyan-300">{item.author}</span>
              </p>
              <p className="text-[11px] text-cyan-600">
                Descargas verificadas: {item.downloads}
              </p>
            </div>

            {/* Botón de compra */}
            <button
              onClick={() => handleBuyItem(item)}
              disabled={false}
              className="w-full py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold uppercase rounded-xl"
            >
              {item.id === 1 ? 'Comprar & Desbloquear Clave' : 'Comprar'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Marketplace;
NEWFILE

echo "=== 3. Moviendo el nuevo archivo a la ubicación correcta ==="
mv /tmp/Marketplace_new.jsx frontend/src/pages/Marketplace.jsx

echo "=== 4. Confirmando cambios con git status ==="
git status

echo "=== Script finalizado ==="
