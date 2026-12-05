import React from 'react';

const Comparison = () => {
  return (
    <div className="space-y-8 font-mono">
      <div className="border-b border-emerald-900/60 pb-3">
        <h2 className="text-lg font-bold text-emerald-400 uppercase tracking-wide">&gt; COMPARATIVA TÉCNICA & COMUNIDAD</h2>
        <p className="text-xs text-emerald-600">Evaluación frente a Lit Protocol, Storj y Arweave, y ecosistema Stellar Chile.</p>
      </div>

      {/* Cuadro Comparativo */}
      <div className="sci-folder-card p-6 border-cyan-500/60 overflow-hidden">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">&gt; CUADRO COMPARATIVO CON SOLUCIONES EXISTENTES</h3>
          <p className="text-[11px] text-cyan-600">Costos, soberanía de claves, persistencia y red de liquidación.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-cyan-800 text-cyan-400 uppercase tracking-wider bg-black/60">
                <th className="py-3 px-4">Característica</th>
                <th className="py-3 px-4 text-emerald-400 font-bold">Stellar_Storage</th>
                <th className="py-3 px-4 text-cyan-300">Lit Protocol</th>
                <th className="py-3 px-4 text-cyan-300">Storj</th>
                <th className="py-3 px-4 text-cyan-300">Arweave</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyan-950 text-xs">
              <tr className="hover:bg-cyan-950/30 transition-colors">
                <td className="py-3 px-4 font-bold text-cyan-200">Red & Settlement</td>
                <td className="py-3 px-4 text-emerald-400 font-bold">Stellar / Soroban (XLM)</td>
                <td className="py-3 px-4 text-cyan-500">Multi-chain (EVM/Cosmos)</td>
                <td className="py-3 px-4 text-cyan-500">Ethereum / Custodiado</td>
                <td className="py-3 px-4 text-cyan-500">Arweave Blockchain</td>
              </tr>
              <tr className="hover:bg-cyan-950/30 transition-colors">
                <td className="py-3 px-4 font-bold text-cyan-200">Gestión de Claves</td>
                <td className="py-3 px-4 text-emerald-400 font-bold">AES-256 + Soroban Escrow</td>
                <td className="py-3 px-4 text-cyan-500">Threshold PKP Nodes</td>
                <td className="py-3 px-4 text-cyan-500">Servidores Satélites</td>
                <td className="py-3 px-4 text-cyan-500">Público / Gateway</td>
              </tr>
              <tr className="hover:bg-cyan-950/30 transition-colors">
                <td className="py-3 px-4 font-bold text-cyan-200">Costo Transacción</td>
                <td className="py-3 px-4 text-emerald-400 font-bold">Ultra-bajo (&lt; $0.0001 XLM)</td>
                <td className="py-3 px-4 text-cyan-500">Medio/Alto (Gas EVM)</td>
                <td className="py-3 px-4 text-cyan-500">Variable según red</td>
                <td className="py-3 px-4 text-cyan-500">Endowment inicial</td>
              </tr>
              <tr className="hover:bg-cyan-950/30 transition-colors">
                <td className="py-3 px-4 font-bold text-cyan-200">Persistencia</td>
                <td className="py-3 px-4 text-emerald-400 font-bold">P2P Seed Node + IPFS</td>
                <td className="py-3 px-4 text-cyan-500">Dependiente de capa externa</td>
                <td className="py-3 px-4 text-cyan-500">Red Storj Nodes</td>
                <td className="py-3 px-4 text-emerald-400 font-bold">Permanente (Permaweb)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Esquema de Liberación de Claves Soroban */}
      <div className="sci-folder-card p-6 border-cyan-500/60 space-y-4">
        <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">&gt; ESQUEMA DE GESTIÓN Y LIBERACIÓN DE CLAVES POST-PAGO</h3>
        <p className="text-xs text-cyan-200/90 leading-relaxed">
          Stellar_Storage implementa un contrato inteligente en <strong>Soroban</strong> que actúa como un escrow criptográfico automatizado:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="bg-black/80 p-4 border border-cyan-700 rounded-xl space-y-2">
            <span className="text-xs text-emerald-400 font-bold">[01] Cifrado Local</span>
            <p className="text-[11px] text-cyan-300/80">El emisor cifra el archivo con AES-256 en su navegador. La clave simétrica se almacena protegida.</p>
          </div>
          <div className="bg-black/80 p-4 border border-cyan-700 rounded-xl space-y-2">
            <span className="text-xs text-emerald-400 font-bold">[02] Escrow en Soroban</span>
            <p className="text-[11px] text-cyan-300/80">El comprador deposita XLM en el contrato Soroban, emitiendo un evento comprobable on-chain.</p>
          </div>
          <div className="bg-black/80 p-4 border border-cyan-700 rounded-xl space-y-2">
            <span className="text-xs text-emerald-400 font-bold">[03] Liberación Soberana</span>
            <p className="text-[11px] text-cyan-300/80">Al confirmarse la tx, el contrato valida la transferencia y se libera la clave de descifrado al cliente.</p>
          </div>
        </div>
      </div>

      {/* Comunidad Stellar Chile */}
      <div className="sci-folder-card p-6 border-cyan-500/60 space-y-4">
        <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">&gt; PARTICIPACIÓN EN LA COMUNIDAD & STELLAR CHILE</h3>
        <p className="text-xs text-cyan-200/90 leading-relaxed">
          Proyecto activo e impulsado en el marco del ecosistema de desarrolladores de Stellar Chile y Stellar Community Fund:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <a href="https://stellar.org" target="_blank" rel="noreferrer" className="p-4 bg-black/80 border border-cyan-700 hover:border-emerald-400 rounded-xl transition-all">
            <p className="text-xs font-bold text-emerald-400 uppercase">&gt; Stellar Docs</p>
            <p className="text-[10px] text-cyan-500 mt-1">Guías oficiales y documentación de Soroban.</p>
          </a>
          <a href="https://github.com/stellar" target="_blank" rel="noreferrer" className="p-4 bg-black/80 border border-cyan-700 hover:border-emerald-400 rounded-xl transition-all">
            <p className="text-xs font-bold text-emerald-400 uppercase">&gt; Stellar GitHub</p>
            <p className="text-[10px] text-cyan-500 mt-1">SDKs y contratos de referencia.</p>
          </a>
          <div className="p-4 bg-black/80 border border-cyan-700 rounded-xl">
            <p className="text-xs font-bold text-emerald-400 uppercase">&gt; Stellar Chile Meetups</p>
            <p className="text-[10px] text-cyan-500 mt-1">Comunidad activa de desarrolladores en Santiago y regiones.</p>
          </div>
          <div className="p-4 bg-black/80 border border-cyan-700 rounded-xl">
            <p className="text-xs font-bold text-emerald-400 uppercase">&gt; SCF Awards</p>
            <p className="text-[10px] text-cyan-500 mt-1">Postulaciones e infraestructura Web3 en Stellar.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Comparison;
