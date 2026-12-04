import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import Vault from './pages/Vault';
import UploadView from './pages/UploadView';
import Marketplace from './pages/Marketplace';

function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900/80 backdrop-blur-xl border-r border-slate-800 flex flex-col justify-between p-6">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <span className="text-white font-black text-xl">S</span>
            </div>
            <div>
              <h1 className="font-bold text-white tracking-wider">Stellar_Storage</h1>
              <p className="text-xs text-emerald-400 font-mono">Testnet Online</p>
            </div>
          </div>

          <nav className="space-y-1">
            {[
              { id: 'dashboard', label: 'Panel de Control', icon: '📊' },
              { id: 'vault', label: 'Mi Bóveda', icon: '🛡️' },
              { id: 'upload', label: 'Subir Archivo', icon: '☁️' },
              { id: 'marketplace', label: 'Marketplace', icon: '🌐' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                  currentTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl text-xs space-y-2">
          <div className="flex justify-between items-center text-slate-400">
            <span>Red</span>
            <span className="text-emerald-400 font-mono">Stellar Testnet</span>
          </div>
          <div className="flex justify-between items-center text-slate-400">
            <span>Billetera</span>
            <span className="text-indigo-400 font-mono">GDCH...49Xa</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="h-20 border-b border-slate-800 px-8 flex items-center justify-between bg-slate-900/40 backdrop-blur-xl">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>Sección actual:</span>
            <span className="text-white font-semibold uppercase tracking-wider text-xs px-2.5 py-1 rounded-md bg-slate-800">{currentTab}</span>
          </div>
          <div className="flex items-center gap-4">
            <button className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-medium px-4 py-2 rounded-xl text-xs transition-colors">
              Conectar Freighter
            </button>
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
              SS
            </div>
          </div>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          {currentTab === 'dashboard' && <Dashboard />}
          {currentTab === 'vault' && <Vault />}
          {currentTab === 'upload' && <UploadView />}
          {currentTab === 'marketplace' && <Marketplace />}
        </main>
      </div>
    </div>
  );
}

export default App;
