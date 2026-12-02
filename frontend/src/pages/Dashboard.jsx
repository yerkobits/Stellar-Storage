import React, { useState, useEffect } from 'react';
import { getAccountDetails } from '../services/stellarService';

// Reemplaza con una clave pública válida de Testnet para probar
const TEST_PUBLIC_KEY = 'GDCH...'; 

const Dashboard = () => {
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const account = await getAccountDetails(TEST_PUBLIC_KEY);
        // Stellar devuelve balances como array
        const xlms = account.balances.find(b => b.asset_type === 'native');
        setBalance(xlms.balance);
      } catch (err) {
        console.error("No se pudo cargar el balance");
      } finally {
        setLoading(false);
      }
    };

    fetchBalance();
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6 text-indigo-400">Mi Bóveda</h1>
      
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 mb-6">
        <h2 className="text-sm text-gray-400">Balance en la Bóveda</h2>
        <p className="text-3xl font-bold text-white">
          {loading ? 'Cargando...' : `${balance || '0'} XLM`}
        </p>
      </div>

      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
        <h2 className="text-lg font-semibold mb-4">Archivos almacenados</h2>
        <button className="mt-6 w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded transition-colors">
          Subir nuevo archivo
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
