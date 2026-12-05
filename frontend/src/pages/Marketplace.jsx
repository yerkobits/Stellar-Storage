import React, { useState, useEffect } from 'react';
import { sorobanService } from '../services/sorobanService';

const Marketplace = () => {
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItemId, setActiveItemId] = useState(null);
  const [txStatus, setTxStatus] = useState(null);
  const [txHash, setTxHash] = useState('');

  useEffect(() => {
    const loadMarketplaceItems = () => {
      const savedLibrary = localStorage.getItem('sovereign_library_files') || localStorage.getItem('sovereign_contributions_files');
      let loaded = [];
      if (savedLibrary) {
        try {
          const parsed = JSON.parse(savedLibrary);
          if (Array.isArray(parsed)) {
            loaded = parsed
              .filter((item) => {
                const idStr = String(item.id || '');
                const nameStr = String(item.name || item.title || '');
                return !idStr.startsWith('mock-') && !nameStr.startsWith('mock-');
              })
              .map((item) => ({
                id: String(item.id),
                title: item.name || item.title,
                author: item.author || 'P2P_Node',
                price: String(item.price || '10').replace(/[\s,.]/g, ''),
                size: String(item.size || '5000000').replace(/[\s,.]/g, ''),
                assetHash: item.cid || item.hash || '3a2c59b8100f899a2c59b8100f8',
                status: 'DISPONIBLE EN RED P2P',
              }));
          }
        } catch (e) {
          console.error('Error loading marketplace items:', e);
        }
      }

      setItems(loaded);
    };

    loadMarketplaceItems();
  }, []);

  const handleBuyItem = async (item) => {
    setTxStatus('pending');
    setActiveItemId(item.id);
    setTxHash('');

    try {
      const buyerPubkey = await sorobanService.getPublicKey();
      const result = await sorobanService.requestAccess(buyerPubkey, item.assetHash);

      setTxStatus('success');
      setTxHash(result.hash || 'OK');
      alert(`¡Acceso solicitado y pago escrow ejecutado con éxito!\nTx: ${result.hash}`);
    } catch (error) {
      console.error(error);
      setTxStatus('error');
      alert('Error en la solicitud de acceso: ' + error.message);
    }
  };

  const filteredItems = searchQuery.trim()
    ? items.filter((i) =>
        String(i.title || '').toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        String(i.author || '').toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : items;

  return (
    <div className="space-y-6 font-mono">
      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-emerald-900/60 pb-3">
        <div>
          <h2 className="text-lg font-bold text-emerald-400 uppercase tracking-wide">&gt; MARKETPLACE P2P</h2>
          <p className="text-xs text-emerald-600">Catálogo de archivos compartidos en la red soberana P2P y protegidos por Soroban Escrow.</p>
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar archivo o autor..."
          className="bg-black border border-cyan-800 rounded-lg px-3 py-1.5 text-xs text-cyan-200 placeholder:text-emerald-700 w-full sm:w-64 focus:outline-none focus:border-cyan-400"
        />
      </div>

      {filteredItems.length === 0 ? (
        <div className="sci-folder-card p-8 text-center text-xs text-emerald-600">
          No hay archivos publicados en el marketplace que coincidan con la búsqueda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-h-[75vh] overflow-y-auto pr-1">
          {filteredItems.map((item) => (
            <div key={item.id} className="sci-folder-card relative p-6 flex flex-col justify-between group">
              <div className="absolute -top-3.5 left-6 bg-slate-900 border-t-2 border-x-2 border-cyan-500/80 px-3 py-0.5 text-[10px] font-mono text-cyan-300 rounded-t-lg">
                [ID: #{item.id}]
              </div>

              <div className="mt-2 mb-4 bg-slate-950/95 border border-cyan-500/40 rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] bg-cyan-950 text-cyan-300 px-2 py-0.5 border border-cyan-700">
                    P2P ASSET
                  </span>
                  <span className="text-xs text-emerald-400 font-bold">{item.price} XLM</span>
                </div>

                <h3 className="text-sm font-bold text-cyan-200 truncate">{item.title}</h3>
                <p className="text-[11px] text-cyan-500 truncate">AUTOR: <span className="text-cyan-300">{item.author}</span></p>
                <p className="text-[11px] text-cyan-500">TAMAÑO: <span className="text-cyan-300">{item.size} bytes</span></p>

                <div className="pt-2 border-t border-emerald-900/60 flex justify-between items-center text-[10px]">
                  <span className="text-emerald-400 font-bold">{item.status}</span>
                </div>
              </div>

              <button
                onClick={() => handleBuyItem(item)}
                disabled={txStatus === 'pending' && activeItemId === item.id}
                className="w-full py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                {txStatus === 'pending' && activeItemId === item.id ? 'Escrow en proceso...' : `>> Solicitar Acceso (${item.price} XLM)`}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Marketplace;
