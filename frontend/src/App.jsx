import React, { useState, useEffect, useCallback } from 'react';
import Dashboard from './pages/Dashboard';
import Library from './pages/Library';
import Marketplace from './pages/Marketplace';
import Help from './pages/Help';
import { sorobanService } from './services/sorobanService';

function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [connecting, setConnecting] = useState(false);

  const checkWalletSilently = useCallback(async () => {
    try {
      const address = await sorobanService.tryGetPublicKey();
      if (address) {
        setWalletAddress(address);
        setWalletConnected(true);
      }
    } catch (e) {
      console.log('Wallet no está conectada aún');
    }
  }, []);

  useEffect(() => {
    checkWalletSilently();
  }, [checkWalletSilently]);

  useEffect(() => {
    if (walletConnected) return;
    const handleFocus = () => {
      checkWalletSilently();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [walletConnected, checkWalletSilently]);

  const connectWallet = async () => {
    setConnecting(true);
    try {
      const address = await sorobanService.getPublicKey();
      setWalletAddress(address);
      setWalletConnected(true);
    } catch (error) {
      console.error('Error conectando wallet:', error);
      alert(error.message || 'No se pudo conectar con la billetera.');
    } finally {
      setConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setWalletConnected(false);
    setWalletAddress('');
  };

  const navigationItems = [
    { id: 'dashboard', label: 'Mi Estado', icon: '⚡', badge: 'LIVE' },
    { id: 'library', label: 'Mis Aportes', icon: '🗄️', badge: '12' },
    { id: 'marketplace', label: 'Marketplace', icon: '🌐', badge: 'P2P' },
    { id: 'help', label: 'Ayuda & Guía', icon: '❓', badge: 'DOCS' },
  ];

  const shortAddress = walletAddress
    ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
    : '';

  return (
    <div className="min-h-screen bg-black text-emerald-400 font-mono relative scanline flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <header className="md:hidden border-b-2 border-emerald-500/80 bg-black/95 px-4 h-16 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-emerald-400 hover:text-emerald-300 border border-emerald-600 rounded bg-emerald-950/50"
          >
            ☰
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-black border-2 border-emerald-400 flex items-center justify-center font-bold text-emerald-400 shadow-[0_0_10px_rgba(34,197,94,0.4)]">
              <svg viewBox="0 0 512 512" className="w-5 h-5 fill-current text-emerald-400">
                <circle cx="256" cy="256" r="180" fill="none" stroke="currentColor" strokeWidth="28" strokeDasharray="12 8"/>
                <path d="M160 210h192v110H160z" fill="#000" stroke="currentColor" strokeWidth="14"/>
              </svg>
            </div>
            <span className="text-base font-black text-emerald-400 tracking-wider">Stellar_Storage</span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-[10px] uppercase px-1.5 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-600">Testnet</span>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/90 backdrop-blur-md md:hidden flex flex-col p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-emerald-800 pb-4">
            <span className="text-emerald-400 font-bold uppercase">{'>'} Navegación</span>
            <button onClick={() => setMobileMenuOpen(false)} className="text-red-400 font-bold text-lg">[X]</button>
          </div>
          {navigationItems.map((n) => (
            <button
              key={n.id}
              onClick={() => { setCurrentTab(n.id); setMobileMenuOpen(false); }}
              className={`flex items-center justify-between p-3 rounded-xl border text-sm ${currentTab === n.id ? 'bg-emerald-500 text-black font-bold border-emerald-400 shadow-[0_0_12px_rgba(34,197,94,0.5)]' : 'bg-black/80 text-emerald-300 border-emerald-900 hover:border-emerald-500'}`}
            >
              <span className="flex items-center gap-3">
                <span>{n.icon}</span> {n.label}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700">{n.badge}</span>
            </button>
          ))}
        </div>
      )}

      <aside className={`hidden md:flex flex-col border-r-2 border-emerald-500/60 bg-black/95 transition-all duration-300 sticky top-0 h-screen z-30 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-4 h-16 border-b-2 border-emerald-500/60 flex items-center justify-between">
          {sidebarOpen ? (
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="w-9 h-9 bg-black border-2 border-emerald-400 flex items-center justify-center font-bold text-emerald-400 shadow-[0_0_10px_rgba(34,197,94,0.4)] flex-shrink-0">
                <svg viewBox="0 0 512 512" className="w-5 h-5 fill-current text-emerald-400">
                  <circle cx="256" cy="256" r="180" fill="none" stroke="currentColor" strokeWidth="28" strokeDasharray="12 8"/>
                  <path d="M160 210h192v110H160z" fill="#000" stroke="currentColor" strokeWidth="14"/>
                </svg>
              </div>
              <div className="truncate">
                <span className="text-sm font-black text-emerald-400 tracking-wider block truncate">Stellar_Storage</span>
                <span className="text-[10px] text-emerald-600 uppercase font-mono">Testnet Online</span>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 mx-auto bg-black border-2 border-emerald-400 flex items-center justify-center font-bold text-emerald-400 shadow-[0_0_10px_rgba(34,197,94,0.4)]">⚡</div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 text-emerald-400 hover:text-emerald-200 border border-emerald-800 rounded bg-emerald-950/40 text-xs"
            title={sidebarOpen ? 'Colapsar Sidebar' : 'Expandir Sidebar'}
          >
            {sidebarOpen ? '«' : '»'}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-3 overflow-y-auto">
          {navigationItems.map((r) => (
            <button
              key={r.id}
              onClick={() => setCurrentTab(r.id)}
              title={r.label}
              className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${currentTab === r.id ? 'bg-emerald-500 text-black font-bold border-emerald-400 shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 'bg-black/60 text-emerald-400 border-emerald-900/80 hover:border-emerald-500 hover:bg-emerald-950/40'}`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <span className="text-lg flex-shrink-0">{r.icon}</span>
                {sidebarOpen && <span className="text-xs font-mono uppercase tracking-wider truncate">{r.label}</span>}
              </div>
              {sidebarOpen && <span className={`text-[10px] px-1.5 py-0.5 rounded border ${currentTab === r.id ? 'bg-black text-emerald-300 border-emerald-600' : 'bg-emerald-950 text-emerald-400 border-emerald-800'}`}>{r.badge}</span>}
            </button>
          ))}

          <div className="p-4 border-t border-emerald-900/60 bg-black/90 text-xs space-y-2">
            {sidebarOpen && (
              <div className="flex justify-between items-center text-[10px] text-emerald-500">
                <span>Red:</span>
                <span className="text-emerald-400 font-bold">Stellar Testnet</span>
              </div>
            )}
            <div className="flex justify-between items-center text-[10px] text-emerald-500">
              <span>Wallet:</span>
              {walletConnected ? (
                <span className="text-cyan-400 font-mono truncate max-w-[120px]">{shortAddress}</span>
              ) : (
                <span className="text-emerald-400 font-mono">Desconectada</span>
              )}
            </div>
          </div>
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden md:flex border-b-2 border-emerald-500/80 bg-black/95 px-8 h-16 items-center justify-between sticky top-0 z-30 shadow-[0_4px_20px_rgba(34,197,94,0.15)]">
          <div className="flex items-center space-x-2">
            <span className="text-xs uppercase px-2 py-1 bg-emerald-950 text-emerald-300 border border-emerald-600 font-bold">
              {'>'} Sección actual: {currentTab.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center space-x-4">
            {walletConnected ? (
              <div className="flex items-center space-x-2 bg-emerald-950/90 border border-emerald-500 px-3 py-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-mono text-emerald-300 truncate max-w-[140px]">{walletAddress}</span>
                <button
                  onClick={disconnectWallet}
                  className="ml-2 text-xs text-red-400 hover:text-red-300 font-bold font-mono cursor-pointer"
                >
                  [Exit]
                </button>
              </div>
            ) : (
              <button
                onClick={connectWallet}
                disabled={connecting}
                className={`px-4 py-2 text-xs font-bold uppercase bg-black hover:bg-emerald-950 text-emerald-400 border border-emerald-500 transition-colors font-mono shadow-[0_0_8px_rgba(34,197,94,0.2)] cursor-pointer ${connecting ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                {connecting ? 'Conectando...' : 'Conectar Billetera'}
              </button>
            )}
            <div className="w-9 h-9 rounded-full bg-emerald-950 border-2 border-emerald-400 flex items-center justify-center font-bold text-emerald-400 text-xs shadow-[0_0_10px_rgba(34,197,94,0.4)] overflow-hidden">
              {shortAddress || 'SS'}
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 overflow-y-auto">
          {currentTab === 'dashboard' && (
            <Dashboard
              walletConnected={walletConnected}
              walletAddress={walletAddress}
              onConnectWallet={connectWallet}
              connecting={connecting}
            />
          )}
          {currentTab === 'library' && (
            <Library
              walletConnected={walletConnected}
              walletAddress={walletAddress}
            />
          )}
          {currentTab === 'marketplace' && <Marketplace />}
          {currentTab === 'help' && <Help />}
        </main>

        <footer className="border-t-2 border-emerald-500/60 py-6 text-center text-xs text-emerald-600 space-y-2 bg-black font-mono">
          <div>Stellar_Storage dApp · Red de Almacenamiento Soberano P2P · Soroban Testnet</div>
          <div>
            Contrato Escrow: {' '}
            <a href="https://stellar.expert/explorer/testnet" target="_blank" rel="noreferrer" className="text-emerald-400 underline">
              CDPIZKCVSFL4BEPNQTH7RWKTFACC5ANXJ7ROM3AHVTX3UONEX4NE7JLX
            </a>
          </div>
          <div className="pt-1 flex items-center justify-center gap-4 text-[11px]">
            <span className="text-emerald-500">Nodo P2P: Online (42ms)</span>
            <a href="https://stellar.org" target="_blank" rel="noreferrer" className="text-cyan-400 underline">Stellar Docs</a>
            <a href="https://github.com/stellar" target="_blank" rel="noreferrer" className="text-cyan-400 underline">GitHub</a>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
