import React, { useState } from 'react';

const UploadView = () => {
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [price, setPrice] = useState('10');
  const [encrypting, setEncrypting] = useState(false);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Subir y Cifrar Archivo</h1>
        <p className="text-sm text-slate-400">El archivo se cifrará con AES-256 en tu navegador antes de distribuirse al nodo semilla.</p>
      </div>

      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6">
        <div 
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); if(e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); }}
          className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all ${dragOver ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 hover:border-slate-600 bg-slate-950/40'}`}
        >
          <div className="w-16 h-16 bg-indigo-600/20 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-indigo-500/30">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
          </div>
          {file ? (
            <div>
              <p className="text-white font-semibold text-lg">{file.name}</p>
              <p className="text-xs text-slate-400 mt-1">{(file.size / (1024*1024)).toFixed(2)} MB</p>
              <button onClick={() => setFile(null)} className="mt-3 text-xs text-rose-400 hover:underline">Cambiar archivo</button>
            </div>
          ) : (
            <div>
              <p className="text-slate-200 font-medium">Arrastra tu archivo aquí, o <label className="text-indigo-400 cursor-pointer hover:underline">examina</label></p>
              <input type="file" className="hidden" onChange={(e) => e.target.files[0] && setFile(e.target.files[0])} />
              <p className="text-xs text-slate-500 mt-2">Soporta documentos, imágenes, código o modelos 3D sin límite de tamaño</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-2">Precio de Acceso (XLM)</label>
            <input 
              type="number" 
              value={price} 
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-2">Protocolo de Cifrado</label>
            <select className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors">
              <option>AES-256-GCM + X25519 (Recomendado)</option>
              <option>ChaCha20-Poly1305</option>
            </select>
          </div>
        </div>

        <button className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
          Cifrar y Registrar en Soroban
        </button>
      </div>
    </div>
  );
};

export default UploadView;
