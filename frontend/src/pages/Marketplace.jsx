import React from 'react';

const Marketplace = () => {
  const items = [
    { id: 1, title: 'Dataset IA Genética & Biología', author: 'GCP_Lab', price: '25 XLM', downloads: 142, rating: 4.9 },
    { id: 2, title: 'Motor de Renderizado Voxel C++ Source', author: 'DevStellar', price: '100 XLM', downloads: 89, rating: 5.0 },
    { id: 3, title: 'Guía Avanzada de Criptografía ZK', author: 'CipherPunk', price: '10 XLM', downloads: 310, rating: 4.8 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Explorador Descentralizado</h1>
          <p className="text-sm text-slate-400">Descubre y adquiere contenido verificado de forma segura en la red Stellar.</p>
        </div>
        <input 
          type="text" 
          placeholder="Buscar archivo o autor..." 
          className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 w-64"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {items.map((item) => (
          <div key={item.id} className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-6 rounded-2xl shadow-xl hover:border-indigo-500/50 transition-all flex flex-col justify-between space-y-4">
            <div>
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">Verificado</span>
                <span className="text-emerald-400 font-bold">{item.price}</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-1">{item.title}</h3>
              <p className="text-xs text-slate-400">Autor: <span className="text-slate-200 font-mono">{item.author}</span></p>
            </div>
            <div className="pt-4 border-t border-slate-800/80 flex justify-between items-center">
              <span className="text-xs text-slate-500">⭐ {item.rating} ({item.downloads} descargas)</span>
              <button className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-4 py-2 rounded-xl transition-all shadow-md shadow-indigo-600/20">
                Solicitar Acceso
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Marketplace;
