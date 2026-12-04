echo "=== 0. Verificando directorio actual (ls) ==="
pwd
cd ~/Stellar-Storage/frontend/src
ls -la

echo "=== 1. Creando página de Bóveda (Vault.jsx) ==="
cat << 'INNER_EOF' > pages/Vault.jsx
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
INNER_EOF

echo "=== 2. Creando página de Subida (UploadView.jsx) ==="
cat << 'INNER_EOF' > pages/UploadView.jsx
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
INNER_EOF

echo "=== 3. Creando página de Marketplace (Marketplace.jsx) ==="
cat << 'INNER_EOF' > pages/Marketplace.jsx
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
INNER_EOF

echo "=== 4. Actualizando Dashboard.jsx ==="
cat << 'INNER_EOF' > pages/Dashboard.jsx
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
INNER_EOF

echo "=== 5. Actualizando App.jsx con Navegación Profesional ==="
cat << 'INNER_EOF' > App.jsx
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
INNER_EOF

echo "=== 6. Reconstruyendo aplicación con Vite ==="
npm run build
echo "=== ¡UI/UX Profesional Actualizado con Éxito! ==="
