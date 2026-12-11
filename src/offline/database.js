const DB_NAME = "scout-hike-offline";
const DB_VERSION = 1;

let databasePromise;

export function openDatabase() {
  if (databasePromise) return databasePromise;

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(
      DB_NAME,
      DB_VERSION
    );

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains("queue")) {
        db.createObjectStore("queue", {
          keyPath: "id"
        });
      }

      if (!db.objectStoreNames.contains("cache")) {
        db.createObjectStore("cache", {
          keyPath: "key"
        });
      }
    };

    request.onsuccess = () =>
      resolve(request.result);

    request.onerror = () =>
      reject(request.error);
  });

  return databasePromise;
}

async function transaction(
  storeName,
  mode,
  action
) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);

    const store = tx.objectStore(storeName);
    const request = action(store);

    tx.oncomplete = () =>
      resolve(request.result);

    tx.onerror = () =>
      reject(tx.error);

    tx.onabort = () =>
      reject(tx.error || new Error("Storage aborted"));
  });
}

export function saveLocal(store, record) {
  return transaction(
    store,
    "readwrite",
    objectStore => objectStore.put(record)
  );
}

export function readLocal(store, key) {
  return transaction(
    store,
    "readonly",
    objectStore => objectStore.get(key)
  );
}

export function readAllLocal(store) {
  return transaction(
    store,
    "readonly",
    objectStore => objectStore.getAll()
  );
}

export function deleteLocal(store, key) {
  return transaction(
    store,
    "readwrite",
    objectStore => objectStore.delete(key)
  );
}

export function clearLocal(store) {
  return transaction(
    store,
    "readwrite",
    objectStore => objectStore.clear()
  );
}