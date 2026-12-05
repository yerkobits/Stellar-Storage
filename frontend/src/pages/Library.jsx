import React, { useState, useEffect, useCallback, useRef } from 'react';
import { sorobanService } from '../services/sorobanService';
import {
  sharedFolderService,
  isDirectoryPickerSupported,
  formatBytes,
} from '../services/sharedFolderService';

function getFileExtension(filename) {
  const name = String(filename || '');
  if (!name.includes('.')) return 'FILE';
  return name.split('.').pop().toUpperCase().slice(0, 6);
}

function formatModifiedDate(ms) {
  if (!ms) return '—';
  try {
    return new Date(ms).toLocaleDateString();
  } catch {
    return '—';
  }
}

function formatTimestamp(isoString) {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleString();
  } catch {
    return isoString;
  }
}

function isMatchingContribution(sharedItem, registeredList) {
  if (!sharedItem || !Array.isArray(registeredList)) return null;
  const fileName = sharedItem.name;
  return registeredList.find((reg) => {
    if (!reg) return false;
    const regName = String(reg.name || '');
    if (regName === fileName) return true;
    if (regName === `${fileName}.enc` || `${regName}.enc` === fileName) return true;
    if (reg.cid && typeof reg.cid === 'string' && reg.cid.includes(fileName)) return true;
    return false;
  }) || null;
}

const Library = ({ walletConnected, walletAddress: propWalletAddress }) => {
  const [internalAddress, setInternalAddress] = useState('');
  const activeAddress = propWalletAddress || internalAddress;

  const [files, setFiles] = useState(() => {
    const saved = localStorage.getItem('sovereign_contributions_files');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed)
          ? parsed.filter((item) => {
              const idStr = String(item.id || '');
              const nameStr = String(item.name || item.title || '');
              return !idStr.startsWith('mock-') && !nameStr.startsWith('mock-');
            })
          : [];
      } catch (e) {
        console.error('Error loading contributions:', e);
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('sovereign_contributions_files', JSON.stringify(files));
  }, [files]);

  const [registering, setRegistering] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [newFilePrice, setNewFilePrice] = useState('10');

  // Shared folder states
  const [sharedFolder, setSharedFolder] = useState(null);
  const [loadingFolder, setLoadingFolder] = useState(false);
  const [folderFilter, setFolderFilter] = useState('');
  const folderInputRef = useRef(null);
  const manualFileInputRef = useRef(null);

  // Modal for adding / encrypting a specific file
  const [modalFile, setModalFile] = useState(null);
  const [modalPrice, setModalPrice] = useState('10');
  const [modalProcessing, setModalProcessing] = useState(false);

  useEffect(() => {
    if (!propWalletAddress) {
      const detectAddress = async () => {
        const addr = await sorobanService.tryGetPublicKey();
        if (addr) setInternalAddress(addr);
      };
      detectAddress();
    }
  }, [propWalletAddress]);

  const loadSharedFolderForUser = useCallback(async () => {
    if (!activeAddress) {
      setSharedFolder(null);
      return;
    }
    setLoadingFolder(true);
    try {
      const folder = await sharedFolderService.loadSharedFolder(activeAddress);
      setSharedFolder(folder);
    } catch (e) {
      console.error('Error cargando carpeta compartida:', e);
    } finally {
      setLoadingFolder(false);
    }
  }, [activeAddress]);

  useEffect(() => {
    loadSharedFolderForUser();
  }, [loadSharedFolderForUser]);

  const handlePickSharedFolder = async () => {
    if (!activeAddress) {
      alert('Conecta tu billetera para asociar una carpeta compartida a tu cuenta.');
      return;
    }
    if (isDirectoryPickerSupported()) {
      setLoadingFolder(true);
      try {
        const res = await sharedFolderService.pickSharedFolder(activeAddress);
        if (!res.cancelled) {
          setSharedFolder(res);
          setFolderFilter('');
        }
      } catch (e) {
        console.error('Error seleccionando carpeta:', e);
        alert(e.message || 'No se pudo seleccionar la carpeta compartida.');
      } finally {
        setLoadingFolder(false);
      }
    } else if (folderInputRef.current) {
      folderInputRef.current.click();
    }
  };

  const handleFallbackFolderSelected = async (e) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0 || !activeAddress) return;
    setLoadingFolder(true);
    try {
      const res = await sharedFolderService.importFromFileList(activeAddress, fileList);
      if (!res.cancelled) {
        setSharedFolder(res);
        setFolderFilter('');
      }
    } catch (err) {
      console.error('Error leyendo carpeta:', err);
      alert(err.message || 'No se pudo leer la carpeta seleccionada.');
    } finally {
      setLoadingFolder(false);
      e.target.value = '';
    }
  };

  const handleRefreshFolder = async () => {
    if (!activeAddress) {
      alert('Conecta tu billetera para actualizar tu carpeta compartida.');
      return;
    }

    setLoadingFolder(true);
    try {
      const previousCount = sharedFolder?.files?.length || 0;
      const updated = await sharedFolderService.reauthorizeAndSync(activeAddress);

      if (updated) {
        if (updated.needsRepick) {
          if (folderInputRef.current) {
            folderInputRef.current.click();
          }
          return;
        }

        setSharedFolder(updated);
        const newCount = updated.files?.length || 0;
        const diff = newCount - previousCount;
        if (diff > 0) {
          alert(`Carpeta actualizada con éxito. Se detectaron ${diff} archivo(s) nuevo(s).`);
        } else {
          alert(`Carpeta actualizada. Total: ${newCount} archivo(s) indexado(s).`);
        }
      } else {
        await handlePickSharedFolder();
      }
    } catch (e) {
      console.error('Error actualizando carpeta:', e);
      if (isDirectoryPickerSupported()) {
        try {
          const repicked = await sharedFolderService.pickSharedFolder(activeAddress);
          if (!repicked.cancelled) {
            setSharedFolder(repicked);
          }
        } catch (inner) {
          alert(e.message || 'No se pudo actualizar la carpeta compartida.');
        }
      } else {
        alert(e.message || 'No se pudo actualizar la carpeta compartida.');
      }
    } finally {
      setLoadingFolder(false);
    }
  };

  const handleClearSharedFolder = async () => {
    if (!activeAddress) return;
    setLoadingFolder(true);
    try {
      await sharedFolderService.clearSharedFolder(activeAddress);
      setSharedFolder(null);
      setFolderFilter('');
    } finally {
      setLoadingFolder(false);
    }
  };

  const openAddFileModal = async (fileItem) => {
    if (!activeAddress) {
      alert('Conecta tu billetera primero para cifrar y registrar archivos.');
      return;
    }

    if (isMatchingContribution(fileItem, files)) {
      alert(`El archivo "${fileItem.name}" ya está registrado en Stellar_Storage con identificador único en Soroban.`);
      return;
    }

    let fileToUse = null;
    if (sharedFolder?.source === 'fs-access') {
      try {
        fileToUse = await sharedFolderService.getFileFromSharedFolder(activeAddress, fileItem.relativePath);
      } catch (err) {
        console.warn('Error leyendo archivo real:', err);
      }
    }

    if (!fileToUse) {
      const fallbackBlob = new Blob([`stellar-storage:content:${fileItem.name}`], {
        type: fileItem.type || 'application/octet-stream',
      });
      fileToUse = new File([fallbackBlob], fileItem.name, {
        type: fileItem.type || 'application/octet-stream',
        lastModified: fileItem.lastModified || Date.now(),
      });
    }

    setModalFile(fileToUse);
    setModalPrice('10');
  };

  const closeModal = () => {
    setModalFile(null);
    setModalProcessing(false);
  };

  const handleModalEncryptAndPublish = async () => {
    if (!modalFile) return;
    setModalProcessing(true);
    try {
      const authorPubkey = await sorobanService.getPublicKey();
      const encryptedData = await sorobanService.encryptFile(modalFile);

      const result = await sorobanService.registerAsset(
        authorPubkey,
        encryptedData.assetHashHex,
        encryptedData.keyCommitmentHex,
        modalPrice,
        `ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y_${encryptedData.fileName}`
      );

      if (encryptedData.encryptedBlob && encryptedData.encryptedBlob instanceof Blob) {
        const url = URL.createObjectURL(encryptedData.encryptedBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${encryptedData.fileName}.enc`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }

      const newEntry = {
        id: Date.now(),
        name: encryptedData.fileName,
        size: `${(encryptedData.fileSize / (1024 * 1024)).toFixed(1)} MB`,
        cid: encryptedData.assetHashHex.slice(0, 20) + '...',
        price: modalPrice,
        status: 'CIFRADO & REGISTRADO',
        key: encryptedData.keyHex,
        hash: result.hash,
      };

      setFiles((prev) => [newEntry, ...prev]);
      alert(`¡Archivo cifrado y publicado en Soroban con éxito!\nTx: ${result.hash}`);
      closeModal();
    } catch (error) {
      console.error(error);
      alert('Error en el proceso: ' + error.message);
    } finally {
      setModalProcessing(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUploadAndRegister = async () => {
    if (!selectedFile) {
      alert('Por favor selecciona un archivo primero.');
      return;
    }

    setRegistering(true);
    try {
      const authorPubkey = await sorobanService.getPublicKey();
      
      const encryptedData = await sorobanService.encryptFile(selectedFile);
      
      const result = await sorobanService.registerAsset(
        authorPubkey,
        encryptedData.assetHashHex,
        encryptedData.keyCommitmentHex,
        newFilePrice,
        `ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y_${encryptedData.fileName}`
      );

      if (encryptedData.encryptedBlob && encryptedData.encryptedBlob instanceof Blob) {
        const url = URL.createObjectURL(encryptedData.encryptedBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${encryptedData.fileName}.enc`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }

      const newEntry = {
        id: Date.now(),
        name: encryptedData.fileName,
        size: `${(encryptedData.fileSize / (1024 * 1024)).toFixed(1)} MB`,
        cid: encryptedData.assetHashHex.slice(0, 20) + '...',
        price: newFilePrice,
        status: 'CIFRADO & REGISTRADO',
        key: encryptedData.keyHex,
        hash: result.hash,
      };

      setFiles([newEntry, ...files]);
      setSelectedFile(null);
      if (manualFileInputRef.current) manualFileInputRef.current.value = '';
      alert(`¡Archivo cifrado y registrado en Soroban con éxito!\nTx Hash: ${result.hash}\n(El archivo cifrado .enc se ha descargado a tu equipo).`);
    } catch (error) {
      console.error(error);
      alert('Error en el proceso: ' + error.message);
    } finally {
      setRegistering(false);
    }
  };

  const sharedFiles = sharedFolder?.files || [];
  const totalSharedBytes = sharedFiles.reduce((acc, f) => acc + (Number(f.size) || 0), 0);
  const filteredSharedFiles = folderFilter.trim()
    ? sharedFiles.filter((f) =>
        String(f.relativePath || f.name).toLowerCase().includes(folderFilter.trim().toLowerCase())
      )
    : sharedFiles;

  const uploadedCount = sharedFiles.filter((f) => isMatchingContribution(f, files)).length;

  return (
    <div className="space-y-8 font-mono relative">
      {/* Modal Agregar Archivo */}
      {modalFile && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="sci-folder-card p-6 border-cyan-400 bg-black max-w-lg w-full space-y-4 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
            <div className="flex justify-between items-center border-b border-cyan-800 pb-3">
              <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                &gt; AGREGAR ARCHIVO A STELLAR_STORAGE
              </h3>
              <button
                onClick={closeModal}
                disabled={modalProcessing}
                className="text-red-400 hover:text-red-200 text-sm font-bold px-2 py-0.5 cursor-pointer"
              >
                [X]
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-950/90 border border-cyan-800 rounded-lg space-y-1">
                <p className="text-cyan-400 font-bold truncate">Archivo: {modalFile.name}</p>
                <p className="text-[11px] text-emerald-400">
                  Tamaño: {formatBytes(modalFile.size)} · Tipo: {modalFile.type || 'binario'}
                </p>
                <p className="text-[10px] text-cyan-600">
                  Se cifrará localmente con AES-256 GCM antes de publicarse en Soroban Testnet.
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <label className="text-xs text-cyan-300 font-bold">Precio del activo (XLM):</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={modalPrice}
                  onChange={(e) => setModalPrice(e.target.value)}
                  disabled={modalProcessing}
                  className="bg-black border border-cyan-600 rounded px-3 py-1.5 text-xs text-white w-28 text-right font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-cyan-900/60">
              <button
                onClick={closeModal}
                disabled={modalProcessing}
                className="px-4 py-2 border border-slate-700 hover:border-slate-500 text-slate-400 text-xs uppercase rounded cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleModalEncryptAndPublish}
                disabled={modalProcessing}
                className="px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase rounded cursor-pointer disabled:opacity-50"
              >
                {modalProcessing ? 'Cifrando & Publicando...' : '>> Cifrar & Compartir en P2P'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center border-b border-emerald-900/60 pb-3">
        <div>
          <h2 className="text-lg font-bold text-emerald-400 uppercase tracking-wide">&gt; MIS APORTES</h2>
          <p className="text-xs text-emerald-600">
            Gestiona tu carpeta de archivos compartidos P2P y publica aportes cifrados protegidos por contratos Soroban.
          </p>
        </div>
      </div>

      {/* Shared Folder Section */}
      <div className="sci-folder-card p-6 border-cyan-500/60 space-y-4">
        <input
          ref={folderInputRef}
          type="file"
          webkitdirectory=""
          directory=""
          multiple
          onChange={handleFallbackFolderSelected}
          className="hidden"
        />

        <div className="flex flex-wrap justify-between items-start gap-4 border-b border-emerald-900/60 pb-4">
          <div className="space-y-1 min-w-0">
            <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
              &gt; CARPETA DE ARCHIVOS COMPARTIDOS (P2P INCOMING / SEED)
            </h3>
            <p className="text-xs text-emerald-600">
              Carpeta local indexada para la billetera:{' '}
              <span className="text-emerald-300 font-bold">
                {activeAddress ? `${activeAddress.slice(0, 8)}...${activeAddress.slice(-6)}` : 'Billetera no conectada'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handlePickSharedFolder}
              disabled={loadingFolder}
              className="px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase rounded-xl transition-all cursor-pointer disabled:opacity-50"
            >
              {sharedFolder ? 'Cambiar Carpeta' : 'Elegir Carpeta Compartida'}
            </button>

            {sharedFolder && (
              <button
                onClick={handleRefreshFolder}
                disabled={loadingFolder}
                title="Volver a escanear disco para incluir nuevos archivos agregados en Windows/Finder"
                className="px-3 py-2 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500 text-emerald-300 font-bold text-xs uppercase rounded-xl transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                <span>↻</span>
                <span>{loadingFolder ? 'Escaneando...' : 'Actualizar'}</span>
              </button>
            )}

            {sharedFolder && (
              <button
                onClick={handleClearSharedFolder}
                disabled={loadingFolder}
                className="px-3 py-2 bg-black hover:bg-red-950/50 border border-red-700/70 text-red-400 font-bold text-xs uppercase rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                Desvincular
              </button>
            )}
          </div>
        </div>

        {loadingFolder ? (
          <p className="text-xs text-cyan-400">Escaneando contenido de la carpeta compartida...</p>
        ) : !sharedFolder ? (
          <div className="p-6 bg-black/70 border border-dashed border-cyan-800/80 rounded-xl text-center space-y-2">
            <p className="text-xs text-cyan-200 font-bold">
              No has vinculado aún una carpeta compartida a esta billetera.
            </p>
            <p className="text-[11px] text-emerald-600">
              Selecciona una carpeta en tu equipo para indexar tus archivos y prepararlos para cifrar o monetizar en Stellar Testnet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-black/80 border border-emerald-900 rounded-xl">
                <p className="text-[10px] text-cyan-500 uppercase">Carpeta vinculada</p>
                <p className="text-sm font-bold text-cyan-200 truncate">{sharedFolder.folderName}</p>
              </div>
              <div className="p-3 bg-black/80 border border-emerald-900 rounded-xl">
                <p className="text-[10px] text-cyan-500 uppercase">Archivos indexados</p>
                <p className="text-sm font-bold text-white">
                  {sharedFiles.length}{sharedFolder.truncated ? '+' : ''}
                </p>
              </div>
              <div className="p-3 bg-black/80 border border-emerald-900 rounded-xl">
                <p className="text-[10px] text-cyan-500 uppercase">En Stellar_Storage</p>
                <p className="text-sm font-bold text-emerald-400">
                  {uploadedCount} de {sharedFiles.length}
                </p>
              </div>
              <div className="p-3 bg-black/80 border border-emerald-900 rounded-xl">
                <p className="text-[10px] text-cyan-500 uppercase">Tamaño total</p>
                <p className="text-sm font-bold text-emerald-400">{formatBytes(totalSharedBytes)}</p>
              </div>
            </div>

            {sharedFolder.needsPermission && (
              <div className="p-3 bg-amber-950/30 border border-amber-600/60 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-amber-300">
                  Mostrando índice en caché. Haz clic en &quot;Actualizar&quot; para autorizar y escanear archivos nuevos desde disco.
                </span>
                <button
                  onClick={handleRefreshFolder}
                  className="px-3 py-1 bg-amber-500 text-black font-bold text-[11px] uppercase rounded cursor-pointer"
                >
                  Actualizar Ahora
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={folderFilter}
                onChange={(e) => setFolderFilter(e.target.value)}
                placeholder="Buscar archivos en tu carpeta compartida..."
                className="bg-black border border-cyan-800 rounded-lg px-3 py-1.5 text-xs text-cyan-200 placeholder:text-emerald-700 w-full sm:w-72 focus:outline-none focus:border-cyan-400"
              />
              <span className="text-[10px] text-emerald-600">
                Último escaneo: {formatTimestamp(sharedFolder.updatedAt)}
              </span>
            </div>

            {filteredSharedFiles.length === 0 ? (
              <p className="text-xs text-emerald-600 py-2">
                {sharedFiles.length === 0
                  ? 'La carpeta compartida no contiene archivos legibles.'
                  : 'Ningún archivo coincide con el filtro de búsqueda.'}
              </p>
            ) : (
              <div className="max-h-72 overflow-y-auto border border-emerald-900/70 rounded-xl bg-black/80 divide-y divide-emerald-950">
                {filteredSharedFiles.map((file, idx) => {
                  const matchingContribution = isMatchingContribution(file, files);
                  const isUploaded = Boolean(matchingContribution);

                  return (
                    <div
                      key={`${file.relativePath}-${idx}`}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs hover:bg-emerald-950/30 transition-colors"
                    >
                      <div
                        onClick={() => {
                          if (!isUploaded) openAddFileModal(file);
                        }}
                        className={`flex items-center gap-3 min-w-0 flex-1 ${
                          isUploaded ? 'cursor-default' : 'cursor-pointer group'
                        }`}
                        title={
                          isUploaded
                            ? 'Este archivo ya se encuentra registrado de forma única en Stellar_Storage'
                            : 'Haz clic para abrir el modal y cifrar/compartir este archivo'
                        }
                      >
                        <span className="text-[10px] px-2 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-800 rounded flex-shrink-0">
                          {getFileExtension(file.name)}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`font-bold truncate ${
                              isUploaded
                                ? 'text-emerald-200'
                                : 'text-cyan-100 group-hover:text-cyan-300 group-hover:underline'
                            }`}
                          >
                            {file.name}
                          </p>
                          <p className="text-[10px] text-emerald-600 truncate">{file.relativePath}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        {isUploaded ? (
                          <span className="text-[10px] px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-600 rounded font-bold">
                            ✓ PUBLICADO ({matchingContribution.price} XLM)
                          </span>
                        ) : (
                          <span className="text-[10px] px-2 py-0.5 bg-slate-900 text-slate-400 border border-slate-700 rounded">
                            PENDIENTE
                          </span>
                        )}

                        <span className="text-emerald-300 font-bold">{formatBytes(file.size)}</span>
                        <span className="text-[10px] text-emerald-600 hidden sm:inline">
                          {formatModifiedDate(file.lastModified)}
                        </span>

                        {!isUploaded && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openAddFileModal(file);
                            }}
                            className="px-2.5 py-1 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-[10px] uppercase font-bold rounded cursor-pointer"
                            title="Abrir modal para cifrar y registrar"
                          >
                            Cifrar & Compartir
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Upload Box */}
      <div id="cifrar-form-anchor" className="sci-folder-card p-6 border-cyan-500/60 space-y-4">
        <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">&gt; CIFRAR Y SUBIR NUEVO ARCHIVO INDIVIDUAL</h3>
        <p className="text-xs text-emerald-600">
          Selecciona un archivo puntual desde tu equipo para cifrarlo con AES-256 localmente y registrarlo en Soroban.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div>
            <input 
              ref={manualFileInputRef}
              type="file" 
              onChange={handleFileChange}
              className="text-xs text-cyan-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-cyan-950 file:text-cyan-300 hover:file:bg-cyan-900"
            />
            {selectedFile && (
              <p className="text-[10px] text-emerald-400 mt-1 truncate">
                Seleccionado: {selectedFile.name} ({formatBytes(selectedFile.size)})
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-cyan-400">Precio (XLM):</span>
            <input 
              type="number" 
              value={newFilePrice} 
              onChange={(e) => setNewFilePrice(e.target.value)}
              className="bg-black border border-cyan-700 rounded-lg px-3 py-1.5 text-xs text-white w-24"
            />
          </div>

          <button
            onClick={handleUploadAndRegister}
            disabled={registering || !selectedFile}
            className={`py-2 px-4 rounded-xl text-xs font-bold uppercase transition-all ${
              registering || !selectedFile 
                ? 'bg-cyan-800 text-slate-500 cursor-not-allowed' 
                : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 cursor-pointer'
            }`}
          >
            {registering ? 'Cifrando y registrando...' : '>> Cifrar & Registrar en Soroban'}
          </button>
        </div>
      </div>

      {/* Registered Contributions Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
          &gt; APORTES PUBLICADOS EN LA RED ({files.length})
        </h3>

        {files.length === 0 ? (
          <p className="text-xs text-emerald-600">
            Aún no has publicado aportes en la red. Cifra y registra un archivo desde tu carpeta compartida arriba.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {files.map((file) => (
              <div key={file.id} className="sci-folder-card relative p-6 flex flex-col justify-between group">
                <div className="absolute -top-3.5 left-6 bg-slate-900 border-t-2 border-x-2 border-cyan-500/80 px-3 py-0.5 text-[10px] font-mono text-cyan-300 rounded-t-lg">
                  [FILE ID: #{file.id}]
                </div>

                <div className="mt-2 mb-4 bg-slate-950/95 border border-cyan-500/40 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] bg-cyan-950 text-cyan-300 px-2 py-0.5 border border-cyan-700">
                      {file.name.includes('.') ? file.name.split('.').pop().toUpperCase() : 'FILE'}
                    </span>
                    <span className="text-xs text-emerald-400 font-bold">{file.price} XLM</span>
                  </div>

                  <h3 className="text-sm font-bold text-cyan-200 mb-2 truncate">{file.name}</h3>
                  <p className="text-[11px] text-cyan-500 mb-1 truncate">CID: <span className="text-cyan-300">{file.cid}</span></p>
                  <p className="text-[11px] text-cyan-500">TAMAÑO: <span className="text-cyan-300">{file.size}</span></p>

                  <div className="mt-3 pt-2 border-t border-emerald-900/60 flex justify-between items-center">
                    <span className="text-[10px] text-emerald-400 font-bold">{file.status}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="bg-black border border-cyan-700 rounded-lg p-2 flex items-center justify-between text-[11px]">
                    <span className="text-cyan-500">KEY:</span>
                    <span className="text-cyan-300 font-mono truncate max-w-[120px]">{file.key}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(file.key);
                        alert(`Clave copiada al portapapeles: ${file.key}`);
                      }}
                      className="text-[10px] px-2 py-0.5 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-600 rounded cursor-pointer"
                    >
                      COPY
                    </button>
                  </div>

                  {file.hash ? (
                    <a
                      href={`https://stellar.expert/explorer/testnet/tx/${file.hash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="block text-center w-full py-2 bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/60 text-emerald-300 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                    >
                      Ver Tx en Stellar Expert &gt;
                    </a>
                  ) : (
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(file.cid || file.name);
                        alert(`Identificador de archivo copiado: ${file.cid || file.name}`);
                      }}
                      className="w-full py-2 bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-700/60 text-cyan-300 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                    >
                      Copiar CID / Hash
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Library;
