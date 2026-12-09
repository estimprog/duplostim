const DB_NAME = 'duplostim-db';
const DB_VERSION = 1;
const DECK_STORE = 'decks';
let databasePromise = null;

function openDatabase() {
  if (databasePromise) return databasePromise;
  databasePromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DECK_STORE)) {
        const store = db.createObjectStore(DECK_STORE, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt');
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(request.error ?? new Error('Could not open IndexedDB'));
    request.onblocked = () => reject(new Error('IndexedDB is blocked by another tab'));
  });
  return databasePromise;
}

async function withStore(mode, work) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(DECK_STORE, mode);
    const store = transaction.objectStore(DECK_STORE);
    let result;
    try {
      result = work(store);
    } catch (error) {
      transaction.abort();
      reject(error);
      return;
    }
    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB transaction failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB transaction aborted'));
  });
}

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

export const deckRepository = {
  async list() {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(DECK_STORE, 'readonly');
      const request = transaction.objectStore(DECK_STORE).getAll();
      request.onsuccess = () => {
        const decks = (request.result ?? []).sort((a, b) =>
          String(b.updatedAt ?? '').localeCompare(String(a.updatedAt ?? '')),
        );
        resolve(decks);
      };
      request.onerror = () => reject(request.error ?? new Error('Could not read decks'));
    });
  },

  async get(id) {
    const db = await openDatabase();
    const transaction = db.transaction(DECK_STORE, 'readonly');
    return requestToPromise(transaction.objectStore(DECK_STORE).get(id));
  },

  async put(deck) {
    await withStore('readwrite', (store) => store.put(deck));
    return deck;
  },

  async delete(id) {
    await withStore('readwrite', (store) => store.delete(id));
  },

  async importDecks(decks) {
    if (!Array.isArray(decks) || decks.length === 0) return 0;
    const existing = await this.list();
    const byId = new Map(existing.map((deck) => [deck.id, deck]));
    for (const deck of decks) {
      if (!deck || typeof deck.id !== 'string' || !Array.isArray(deck.images)) continue;
      const previous = byId.get(deck.id);
      if (!previous || String(deck.updatedAt ?? '') > String(previous.updatedAt ?? '')) {
        byId.set(deck.id, deck);
      }
    }
    const merged = [...byId.values()];
    await withStore('readwrite', (store) => {
      for (const deck of merged) store.put(deck);
    });
    return merged.length;
  },

  async replaceAll(decks) {
    const valid = Array.isArray(decks)
      ? decks.filter((deck) => deck && typeof deck.id === 'string' && Array.isArray(deck.images))
      : [];
    await withStore('readwrite', (store) => {
      store.clear();
      for (const deck of valid) store.put(deck);
    });
    return valid.length;
  },
};

export async function requestPersistentStorage() {
  try {
    if (navigator.storage?.persist) return await navigator.storage.persist();
    return false;
  } catch {
    return false;
  }
}

export async function estimateStorage() {
  try {
    if (navigator.storage?.estimate) return await navigator.storage.estimate();
  } catch {
    // Ignore browsers that expose a partial API.
  }
  return null;
}
