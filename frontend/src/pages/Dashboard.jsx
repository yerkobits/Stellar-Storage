import React, { useEffect, useState, useCallback } from 'react';
import { sorobanService } from '../services/sorobanService';
import { sharedFolderService, formatBytes } from '../services/sharedFolderService';

function isMockContribution(item) {
  if (!item || typeof item !== 'object') return true;
  const idStr = String(item.id || '');
  const nameStr = String(item.name || item.title || '');
  return idStr.startsWith('mock-') || nameStr.startsWith('mock-');
}

function formatTimestamp(isoString) {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleString();
  } catch {
    return isoString;
  }
}

function formatBalance(val, maxDecimals = 4) {
  if (val === null || val === undefined || val === '') return '0.00';
  const clean = String(val).replace(/,/g, '').trim();
  const num = Number(clean);
  if (isNaN(num)) return String(val);

  const parts = clean.split('.');
  const rawInt = parts[0] || '0';

  let decPart = (parts[1] || '').slice(0, maxDecimals);
  if (decPart.length === 1) decPart += '0';
  if (decPart.length === 0) decPart = '00';

  return `${rawInt}.${decPart}`;
}

function eventInvolvesAddress(ev, address) {
  if (!address || !ev) return false;
  if (Array.isArray(ev.topics) && ev.topics.some((t) => t === address)) return true;
  if (ev.data && typeof ev.data === 'object') {
    return Object.values(ev.data).some((v) => v === address);
  }
  return false;
}

const Dashboard = ({
  walletConnected: propWalletConnected,
  walletAddress: propWalletAddress,
  onConnectWallet,
  connecting: propConnecting = false,
}) => {
  const [balance, setBalance] = useState('0.00');
  const [accountExists, setAccountExists] = useState(null);
  const [internalAddress, setInternalAddress] = useState('');
  const [loadingData, setLoadingData] = useState(false);
  const [contributionsCount, setContributionsCount] = useState(0);
  const [onChainAssetsCount, setOnChainAssetsCount] = useState(0);
  const [networkStatus, setNetworkStatus] = useState({ online: false, latestLedger: null });
  const [walletTxs, setWalletTxs] = useState([]);
  const [contractEvents, setContractEvents] = useState([]);
  const [sharedFolderSummary, setSharedFolderSummary] = useState(null);
  const [internalConnected, setInternalConnected] = useState(false);
  const [internalConnecting, setInternalConnecting] = useState(false);

  const isControlled = typeof propWalletConnected === 'boolean';
  const isConnected = isControlled ? propWalletConnected : internalConnected;
  const walletAddress = isControlled ? (propWalletAddress || '') : internalAddress;
  const isConnecting = isControlled ? propConnecting : internalConnecting;

  const handleRetryConnect = async () => {
    if (typeof onConnectWallet === 'function') {
      await onConnectWallet();
      return;
    }

    setInternalConnecting(true);
    try {
      const address = await sorobanService.getPublicKey();
      if (address && typeof address === 'string') {
        setInternalAddress(address);
        setInternalConnected(true);
      }
    } catch (e) {
      console.error('Error connecting wallet:', e);
      setInternalConnected(false);
      alert(e.message || 'No se pudo conectar con la billetera.');
    } finally {
      setInternalConnecting(false);
    }
  };

  const loadRealDashboardData = useCallback(async () => {
    setLoadingData(true);
    try {
      let realLocalContributions = [];
      const savedContributions = localStorage.getItem('sovereign_contributions_files');
      if (savedContributions) {
        try {
          const parsed = JSON.parse(savedContributions);
          if (Array.isArray(parsed)) {
            realLocalContributions = parsed.filter((item) => !isMockContribution(item));
          }
        } catch {
          realLocalContributions = [];
        }
      }

      const [netStatus, contractEventsRes] = await Promise.all([
        sorobanService.getNetworkStatus(),
        sorobanService.getContractEvents(20),
      ]);

      setNetworkStatus(netStatus);
      const eventsList = contractEventsRes.events || [];
      setContractEvents(eventsList);

      const registeredEvents = eventsList.filter((ev) => {
        const name = String(ev.eventName || '').toLowerCase();
        return name.includes('asset') && name.includes('reg');
      });
      setOnChainAssetsCount(registeredEvents.length);

      if (isConnected && walletAddress && typeof walletAddress === 'string') {
        const [accountDetails, txs, folder] = await Promise.all([
          sorobanService.getAccountDetails(walletAddress),
          sorobanService.getAccountTransactions(walletAddress, 5),
          sharedFolderService.loadSharedFolder(walletAddress),
        ]);

        setAccountExists(accountDetails.exists);
        setBalance(accountDetails.balance);
        setWalletTxs(txs);
        setSharedFolderSummary(folder);

        const onChainByAuthor = registeredEvents.filter((ev) =>
          eventInvolvesAddress(ev, walletAddress)
        );
        const localTxHashes = new Set(
          realLocalContributions.map((item) => item.hash).filter(Boolean)
        );
        const uniqueOnChainExtras = onChainByAuthor.filter(
          (ev) => !ev.txHash || !localTxHashes.has(ev.txHash)
        );
        setContributionsCount(realLocalContributions.length + uniqueOnChainExtras.length);
      } else {
        setAccountExists(null);
        setBalance('0.00');
        setWalletTxs([]);
        setSharedFolderSummary(null);
        setContributionsCount(realLocalContributions.length);
      }
    } finally {
      setLoadingData(false);
    }
  }, [isConnected, walletAddress]);

  useEffect(() => {
    if (!isControlled) {
      const checkSilently = async () => {
        const address = await sorobanService.tryGetPublicKey();
        if (address) {
          setInternalAddress(address);
          setInternalConnected(true);
        }
      };
      checkSilently();
    }
  }, [isControlled]);

  useEffect(() => {
    loadRealDashboardData();
  }, [loadRealDashboardData]);

  const sharedFilesCount = sharedFolderSummary?.files?.length || 0;
  const sharedTotalBytes = (sharedFolderSummary?.files || []).reduce(
    (acc, f) => acc + (Number(f.size) || 0),
    0
  );

  return (
    <div className="space-y-8 font-mono relative">
      {!isConnected && (
        <div className="absolute inset-0 z-20 bg-black/80 backdrop-blur-sm flex items-center justify-center rounded-xl border border-emerald-900/50">
          <div className="text-center p-6 border border-emerald-800 bg-black rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.2)]">
            <h3 className="text-emerald-400 font-bold text-lg mb-2">&gt; BILLETERA NO CONECTADA</h3>
            <p className="text-emerald-600 text-xs mb-6">
              Presiona Reintentar para abrir tu billetera e iniciar sesión o autorizar la conexión.
            </p>
            <button
              onClick={handleRetryConnect}
              disabled={isConnecting}
              className={`px-6 py-2 bg-emerald-950 border border-emerald-500 text-emerald-400 font-bold text-xs uppercase hover:bg-emerald-900 transition-all cursor-pointer ${isConnecting ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              {isConnecting ? 'Abriendo Billetera...' : 'Reintentar'}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-emerald-900/60 pb-3">
        <div>
          <h2 className="text-lg font-bold text-emerald-400 uppercase tracking-wide">&gt; MI ESTADO</h2>
          <p className="text-xs text-emerald-600">
            Telemetría en vivo desde Stellar Horizon Testnet y Soroban RPC.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <button
            onClick={loadRealDashboardData}
            disabled={loadingData}
            className="px-3 py-1 bg-emerald-950/60 border border-emerald-700 text-emerald-300 hover:border-emerald-400 rounded text-[11px] uppercase cursor-pointer disabled:opacity-50"
          >
            {loadingData ? 'Actualizando...' : 'Actualizar'}
          </button>
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${networkStatus.online ? 'bg-emerald-400 animate-ping' : 'bg-red-500'}`}></span>
            <span className="text-emerald-300 font-bold">
              {networkStatus.online
                ? `TESTNET ONLINE${networkStatus.latestLedger ? ` (#${networkStatus.latestLedger})` : ''}`
                : 'RPC SIN CONEXIÓN'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="sci-folder-card p-6 border-cyan-500/60">
          <p className="text-xs font-mono uppercase text-cyan-400 mb-1">&gt; BALANCE DISPONIBLE</p>
          <p className="text-3xl font-black text-white">
            {loadingData ? '...' : formatBalance(balance, 4)}{' '}
            <span className="text-cyan-400 text-xl font-normal">XLM</span>
          </p>
          <p className="text-xs text-emerald-400 mt-2 font-mono truncate">
            {walletAddress
              ? accountExists === false
                ? 'Cuenta sin fondos en Testnet'
                : `Wallet: ${walletAddress.slice(0, 8)}...${walletAddress.slice(-6)}`
              : 'Billetera no conectada'}
          </p>
        </div>

        <div className="sci-folder-card p-6 border-cyan-500/60">
          <p className="text-xs font-mono uppercase text-cyan-400 mb-1">&gt; MIS APORTES</p>
          <p className="text-3xl font-black text-white">{loadingData ? '...' : contributionsCount}</p>
          <p className="text-xs text-cyan-300 mt-2 font-mono">
            Aportes registrados en Soroban
          </p>
        </div>

        <div className="sci-folder-card p-6 border-cyan-500/60">
          <p className="text-xs font-mono uppercase text-cyan-400 mb-1">&gt; CARPETA COMPARTIDA</p>
          <p className="text-3xl font-black text-cyan-200">
            {loadingData ? '...' : sharedFilesCount}
          </p>
          <p className="text-xs text-emerald-400 mt-2 font-mono truncate">
            {sharedFolderSummary
              ? `${sharedFolderSummary.folderName} (${formatBytes(sharedTotalBytes)})`
              : 'Configurar en "Mis Aportes"'}
          </p>
        </div>

        <div className="sci-folder-card p-6 border-cyan-500/60">
          <p className="text-xs font-mono uppercase text-cyan-400 mb-1">&gt; ACTIVIDAD CONTRATO</p>
          <p className="text-3xl font-black text-emerald-400">
            {loadingData ? '...' : onChainAssetsCount}
          </p>
          <p className="text-xs text-emerald-500 mt-2 font-mono">
            Activos registrados en cadena
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="sci-folder-card p-6 border-cyan-500/60 space-y-4">
          <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
            &gt; TRANSACCIONES RECIENTES DE LA BILLETERA
          </h3>
          {loadingData ? (
            <p className="text-xs text-emerald-600">Consultando Horizon Testnet...</p>
          ) : walletTxs.length === 0 ? (
            <p className="text-xs text-emerald-600">
              {isConnected
                ? 'No hay transacciones registradas en Testnet para esta cuenta.'
                : 'Conecta tu billetera para ver tus transacciones.'}
            </p>
          ) : (
            <div className="space-y-3">
              {walletTxs.map((tx) => (
                <div
                  key={tx.hash}
                  className="flex items-center justify-between p-3 bg-black/80 border border-emerald-900 rounded-xl text-xs gap-3"
                >
                  <div className="min-w-0">
                    <a
                      href={`https://stellar.expert/explorer/testnet/tx/${tx.hash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-300 hover:underline font-mono block truncate"
                    >
                      {tx.hash.slice(0, 12)}...{tx.hash.slice(-8)}
                    </a>
                    <p className="text-[10px] text-emerald-600">
                      {formatTimestamp(tx.createdAt)} · {tx.operationCount} op(s)
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      tx.successful
                        ? 'text-emerald-400 border-emerald-700 bg-emerald-950/60'
                        : 'text-red-400 border-red-700 bg-red-950/60'
                    }`}
                  >
                    {tx.successful ? 'EXITOSA' : 'FALLIDA'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="sci-folder-card p-6 border-cyan-500/60 space-y-4">
          <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
            &gt; EVENTOS DEL CONTRATO SOROBAN
          </h3>
          <p className="text-[10px] text-emerald-600 truncate">
            Contrato: {sorobanService.contractId}
          </p>
          {loadingData ? (
            <p className="text-xs text-emerald-600">Consultando eventos en Soroban RPC...</p>
          ) : contractEvents.length === 0 ? (
            <p className="text-xs text-emerald-600">
              No se detectaron eventos recientes del contrato en los últimos ledgers.
            </p>
          ) : (
            <div className="space-y-3">
              {contractEvents.slice(0, 5).map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between p-3 bg-black/80 border border-emerald-900 rounded-xl text-xs gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-emerald-200 font-bold truncate">{ev.eventName}</p>
                    <p className="text-[10px] text-emerald-600">
                      Ledger #{ev.ledger} · {formatTimestamp(ev.ledgerClosedAt)}
                    </p>
                  </div>
                  {ev.txHash ? (
                    <a
                      href={`https://stellar.expert/explorer/testnet/tx/${ev.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-cyan-400 underline flex-shrink-0"
                    >
                      Ver Tx
                    </a>
                  ) : (
                    <span className="text-[10px] text-emerald-400 font-bold flex-shrink-0">ON-CHAIN</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
