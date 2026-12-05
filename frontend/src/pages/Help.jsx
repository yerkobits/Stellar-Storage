import React from 'react';

const Help = () => {
  return (
    <div className="space-y-8 font-mono">
      <div className="border-b border-emerald-900/60 pb-3">
        <h2 className="text-lg font-bold text-emerald-400 uppercase tracking-wide">&gt; CENTRO DE AYUDA Y GUÍA DE USO</h2>
        <p className="text-xs text-emerald-600">Documentación oficial de Stellar Storage dApp en Soroban Testnet.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="sci-folder-card p-6 border-cyan-500/60 space-y-3">
          <h3 className="text-sm font-bold text-cyan-300 uppercase">&gt; ¿Qué es Stellar Storage?</h3>
          <p className="text-xs text-emerald-300 leading-relaxed">
            Es una plataforma de almacenamiento soberano descentralizado respaldada por contratos inteligentes Soroban en la red Stellar Testnet. Tus archivos se cifran localmente con AES-GCM antes de ser publicados, garantizando que sólo tú y quienes adquieran el acceso puedan descifrarlos.
          </p>
        </div>

        <div className="sci-folder-card p-6 border-cyan-500/60 space-y-3">
          <h3 className="text-sm font-bold text-cyan-300 uppercase">&gt; ¿Cómo usar la Bóveda y Cifrar?</h3>
          <p className="text-xs text-emerald-300 leading-relaxed">
            1. Conecta tu billetera <strong>Freighter</strong> configurada en <strong>Testnet</strong>.<br/>
            2. Ve a la sección <strong>Mi Bóveda</strong>.<br/>
            3. Selecciona un archivo local, define su precio en XLM y haz clic en <strong>Cifrar &amp; Registrar en Soroban</strong>.<br/>
            4. Aprueba la transacción en Freighter. El archivo cifrado se descargará a tu equipo y la clave quedará protegida en el contrato inteligente.
          </p>
        </div>

        <div className="sci-folder-card p-6 border-cyan-500/60 space-y-3">
          <h3 className="text-sm font-bold text-cyan-300 uppercase">&gt; ¿Cómo funciona el Marketplace P2P?</h3>
          <p className="text-xs text-emerald-300 leading-relaxed">
            En el Marketplace puedes explorar datasets, códigos e investigaciones publicados por otros autores. Al hacer clic en <strong>Comprar &amp; Desbloquear Clave</strong>, se ejecuta el contrato de pagos y liberación de claves en Soroban Testnet para otorgarte acceso seguro.
          </p>
        </div>

        <div className="sci-folder-card p-6 border-cyan-500/60 space-y-3">
          <h3 className="text-sm font-bold text-cyan-300 uppercase">&gt; Requisitos Previos</h3>
          <p className="text-xs text-emerald-300 leading-relaxed">
            • Extensión de navegador <strong>Freighter Wallet</strong> instalada.<br/>
            • Red configurada en <strong>Testnet</strong>.<br/>
            • Fondos de prueba en Testnet XLM (puedes usar el Friendbot oficial de Stellar si lo necesitas).
          </p>
        </div>
      </div>
    </div>
  );
};

export default Help;
