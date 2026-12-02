import Dashboard from './pages/Dashboard';

function App() {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <nav className="p-4 border-b border-gray-700 flex justify-between items-center">
        <h1 className="text-xl font-bold tracking-wider text-indigo-500">Stellar_Storage</h1>
        <div className="text-sm text-gray-400">Conectado (Testnet)</div>
      </nav>
      <main>
        <Dashboard />
      </main>
    </div>
  )
}

export default App
