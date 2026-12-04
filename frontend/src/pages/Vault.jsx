import React, { useState } from 'react';

const Vault = () => {
  const [files, setFiles] = useState([
    { id: 1, name: 'proyecto_final_arquitectura.pdf', size: '4.2 MB', cid: 'bafybeigdyrzt5sfp7udm7hu76uh7y7', price: '15 XLM', status: 'Cifrado & Registrado', date: '2026-12-03' },
    { id: 2, name: 'investigacion_ia_biopunk.zip', size: '28.5 MB', cid: 'bafybeicg5q67k3x67v78u897v6', price: '50 XLM', status: 'Cifrado & Registrado', date: '2026-12-01' },
    { id: 3, name: 'modelo_3d_insecto_biomec.obj', size: '12.1 MB', cid: 'bafybeihg786f5d432345678iuh', price: '25 XLM', status: 'Pendiente de Liberación', date: '2026-11-28' },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Mi Bóveda Descentralizada</h1>
          <p className="text-sm text-gray-400">Archivos cifrados localmente y protegidos por contratos Soroban.</p>
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
          Nuevo Archivo
        </button>
      </div>

      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-950/40">
                <th className="py-4 px-6">Archivo</th>
                <th className="py-4 px-6">CID / Hash</th>
                <th className="py-4 px-6">Tamaño</th>
                <th className="py-4 px-6">Precio</th>
                <th className="py-4 px-6">Estado</th>
                <th className="py-4 px-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm">
              {files.map((file) => (
                <tr key={file.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-4 px-6 font-medium text-slate-200 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs">
                      {file.name.split('.').pop().toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white font-medium">{file.name}</p>
                      <p className="text-xs text-slate-500">{file.date}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-mono text-xs text-slate-400">{file.cid.substring(0, 16)}...</td>
                  <td className="py-4 px-6 text-slate-300">{file.size}</td>
                  <td className="py-4 px-6 font-semibold text-emerald-400">{file.price}</td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {file.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    <button className="text-indigo-400 hover:text-indigo-300 font-medium text-xs bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20 transition-colors">Compartir</button>
                    <button className="text-slate-400 hover:text-white font-medium text-xs bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors">Clave</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Vault;
