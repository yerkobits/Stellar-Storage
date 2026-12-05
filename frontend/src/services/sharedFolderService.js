const DB_NAME = 'stellar_storage_shared_folders';
const DB_VERSION = 1;
const STORE_NAME = 'directory_handles';
const STORAGE_PREFIX = 'stellar_shared_folder_';
const MAX_SCAN_DEPTH = 5;
const MAX_FILES = 1000;

function getStorageKey(walletAddress) {
  return `${STORAGE_PREFIX}${walletAddress || 'default'}`;
}

export function isDirectoryPickerSupported() {
  return typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function';
}

export function formatBytes(bytes) {
  const num = Number(bytes) || 0;
  if (num === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(num) / Math.log(1024)));
  const value = num / Math.pow(1024, idx);
  return `${value >= 10 || idx === 0 ? value.toFixed(0) : value.toFixed(2)} ${units[idx]}`;
}

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB no disponible'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Error abriendo IndexedDB'));
  });
}

async function saveDirectoryHandle(walletAddress, handle) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(handle, walletAddress);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (err) {
    console.warn('No se pudo guardar el handle en IndexedDB:', err);
  }
}

async function getDirectoryHandle(walletAddress) {
  try {
    const db = await openDb();
    const handle = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(walletAddress);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return handle;
  } catch (err) {
    console.warn('No se pudo leer el handle de IndexedDB:', err);
    return null;
  }
}

async function deleteDirectoryHandle(walletAddress) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(walletAddress);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (err) {
    console.warn('No se pudo eliminar el handle de IndexedDB:', err);
  }
}

function saveSnapshot(walletAddress, snapshot) {
  try {
    localStorage.setItem(getStorageKey(walletAddress), JSON.stringify(snapshot));
  } catch (err) {
    console.warn('No se pudo guardar el resumen de la carpeta compartida:', err);
  }
}

function loadSnapshot(walletAddress) {
  try {
    const raw = localStorage.getItem(getStorageKey(walletAddress));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function scanDirectoryHandle(dirHandle, prefix = '', depth = 0, state = { files: [], truncated: false }) {
  if (depth > MAX_SCAN_DEPTH || state.files.length >= MAX_FILES) {
    if (state.files.length >= MAX_FILES) state.truncated = true;
    return state;
  }

  for await (const entry of dirHandle.values()) {
    if (state.files.length >= MAX_FILES) {
      state.truncated = true;
      break;
    }

    if (!entry.name || entry.name.startsWith('.')) {
      continue;
    }

    const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;

    if (entry.kind === 'file') {
      try {
        const file = await entry.getFile();
        state.files.push({
          name: file.name,
          relativePath,
          size: file.size || 0,
          type: file.type || '',
          lastModified: file.lastModified || 0,
        });
      } catch {
        state.files.push({
          name: entry.name,
          relativePath,
          size: 0,
          type: '',
          lastModified: 0,
        });
      }
    } else if (entry.kind === 'directory' && depth < MAX_SCAN_DEPTH) {
      await scanDirectoryHandle(entry, relativePath, depth + 1, state);
    }
  }

  return state;
}

function sortFiles(files) {
  return [...files].sort((a, b) =>
    String(a.relativePath || a.name).localeCompare(String(b.relativePath || b.name))
  );
}

export const sharedFolderService = {
  async loadSharedFolder(walletAddress) {
    if (!walletAddress) return null;

    const cached = loadSnapshot(walletAddress);
    const handle = await getDirectoryHandle(walletAddress);

    if (handle) {
      try {
        const perm = typeof handle.queryPermission === 'function'
          ? await handle.queryPermission({ mode: 'read' })
          : 'prompt';

        if (perm === 'granted') {
          const { files, truncated } = await scanDirectoryHandle(handle);
          const sortedFiles = sortFiles(files);
          const snapshot = {
            folderName: handle.name,
            files: sortedFiles,
            truncated,
            source: 'fs-access',
            updatedAt: new Date().toISOString(),
          };
          saveSnapshot(walletAddress, snapshot);
          return { ...snapshot, needsPermission: false };
        }

        return {
          folderName: handle.name || cached?.folderName || 'Carpeta vinculada',
          files: Array.isArray(cached?.files) ? cached.files : [],
          truncated: Boolean(cached?.truncated),
          source: 'fs-access',
          updatedAt: cached?.updatedAt || null,
          needsPermission: true,
        };
      } catch (err) {
        console.warn('Error consultando carpeta compartida:', err);
      }
    }

    if (cached) {
      return {
        ...cached,
        needsPermission: false,
      };
    }

    return null;
  },

  async pickSharedFolder(walletAddress) {
    if (!walletAddress) {
      throw new Error('Conecta tu billetera antes de elegir una carpeta compartida.');
    }
    if (!isDirectoryPickerSupported()) {
      throw new Error('Tu navegador no soporta la selección nativa de carpetas.');
    }

    try {
      const handle = await window.showDirectoryPicker({ mode: 'read' });
      await saveDirectoryHandle(walletAddress, handle);
      const { files, truncated } = await scanDirectoryHandle(handle);
      const sortedFiles = sortFiles(files);
      const snapshot = {
        folderName: handle.name,
        files: sortedFiles,
        truncated,
        source: 'fs-access',
        updatedAt: new Date().toISOString(),
      };
      saveSnapshot(walletAddress, snapshot);
      return { ...snapshot, needsPermission: false, cancelled: false };
    } catch (err) {
      if (err && (err.name === 'AbortError' || err.code === 20)) {
        return { cancelled: true };
      }
      throw err;
    }
  },

  async importFromFileList(walletAddress, fileList) {
    if (!walletAddress) {
      throw new Error('Conecta tu billetera antes de elegir una carpeta compartida.');
    }
    const rawFiles = Array.from(fileList || []).filter(
      (file) => file.name && !file.name.startsWith('.')
    );
    if (rawFiles.length === 0) {
      return { cancelled: true };
    }

    await deleteDirectoryHandle(walletAddress);

    const firstRel = rawFiles[0].webkitRelativePath || '';
    const folderName = firstRel.includes('/') ? firstRel.split('/')[0] : 'Carpeta compartida';

    const truncated = rawFiles.length > MAX_FILES;
    const files = sortFiles(
      rawFiles.slice(0, MAX_FILES).map((file) => ({
        name: file.name,
        relativePath: file.webkitRelativePath || file.name,
        size: file.size || 0,
        type: file.type || '',
        lastModified: file.lastModified || 0,
      }))
    );

    const snapshot = {
      folderName,
      files,
      truncated,
      source: 'webkitdirectory',
      updatedAt: new Date().toISOString(),
    };
    saveSnapshot(walletAddress, snapshot);
    return { ...snapshot, needsPermission: false, cancelled: false };
  },

  async reauthorizeAndSync(walletAddress) {
    if (!walletAddress) return null;
    const handle = await getDirectoryHandle(walletAddress);

    if (!handle) {
      // If no directory handle is saved, check if the browser supports picking
      if (isDirectoryPickerSupported()) {
        const picked = await this.pickSharedFolder(walletAddress);
        if (!picked.cancelled) return picked;
      }
      const cached = loadSnapshot(walletAddress);
      return cached ? { ...cached, needsPermission: false, needsRepick: true } : null;
    }

    if (typeof handle.requestPermission === 'function') {
      const perm = await handle.requestPermission({ mode: 'read' });
      if (perm !== 'granted') {
        throw new Error('Permiso de lectura denegado para la carpeta compartida.');
      }
    }

    const { files, truncated } = await scanDirectoryHandle(handle);
    const sortedFiles = sortFiles(files);
    const snapshot = {
      folderName: handle.name,
      files: sortedFiles,
      truncated,
      source: 'fs-access',
      updatedAt: new Date().toISOString(),
    };
    saveSnapshot(walletAddress, snapshot);
    return { ...snapshot, needsPermission: false };
  },

  async getFileFromSharedFolder(walletAddress, relativePath) {
    if (!walletAddress || !relativePath) return null;
    const handle = await getDirectoryHandle(walletAddress);
    if (!handle) return null;

    try {
      const parts = relativePath.split('/').filter(Boolean);
      let currentHandle = handle;
      for (let i = 0; i < parts.length - 1; i++) {
        currentHandle = await currentHandle.getDirectoryHandle(parts[i]);
      }
      const fileHandle = await currentHandle.getFileHandle(parts[parts.length - 1]);
      return await fileHandle.getFile();
    } catch (err) {
      console.warn('No se pudo obtener el archivo del handle:', err);
      return null;
    }
  },

  async clearSharedFolder(walletAddress) {
    if (!walletAddress) return;
    await deleteDirectoryHandle(walletAddress);
    try {
      localStorage.removeItem(getStorageKey(walletAddress));
    } catch {
      // ignore
    }
  },
};
