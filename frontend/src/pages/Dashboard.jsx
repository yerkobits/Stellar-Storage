import React from 'react';

const Dashboard = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Panel de Control</h1>
        <p className="text-sm text-slate-400">Estado general de tu nodo y actividad en Stellar Testnet.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-6 rounded-2xl shadow-xl">
          <p className="text-xs font-semibold uppercase text-slate-400 mb-1">Balance en Bóveda</p>
          <p className="text-3xl font-bold text-white">1,450.00 <span className="text-indigo-400 text-xl font-normal">XLM</span></p>
          <p className="text-xs text-emerald-400 mt-2">↑ +12.4% este mes</p>
        </div>
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-6 rounded-2xl shadow-xl">
          <p className="text-xs font-semibold uppercase text-slate-400 mb-1">Archivos Protegidos</p>
          <p className="text-3xl font-bold text-white">12</p>
          <p className="text-xs text-indigo-400 mt-2">3 compartidos activos</p>
        </div>
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-6 rounded-2xl shadow-xl">
          <p className="text-xs font-semibold uppercase text-slate-400 mb-1">Estado del Nodo P2P</p>
          <p className="text-3xl font-bold text-emerald-400 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
            Online
          </p>
          <p className="text-xs text-slate-400 mt-2">Latencia: 42ms • Peers: 8</p>
        </div>
      </div>

      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-6 rounded-2xl shadow-xl">
        <h2 className="text-lg font-bold text-white mb-4">Actividad Reciente</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-800/80 text-sm">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold">✓</div>
              <div>
                <p className="text-white font-medium">Contrato Soroban invocado con éxito</p>
                <p className="text-xs text-slate-500">Hace 2 horas</p>
              </div>
            </div>
            <span className="text-xs font-mono text-emerald-400">+15 XLM</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-800/80 text-sm">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold">🔒</div>
              <div>
                <p className="text-white font-medium">Archivo cifrado localmente: proyecto_final.pdf</p>
                <p className="text-xs text-slate-500">Hace 5 horas</p>
              </div>
            </div>
            <span className="text-xs font-mono text-slate-400">AES-256</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
