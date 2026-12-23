// The "database": one IndexedDB store with a record per table.
//   items     Item[]
//   episodes  { [tmdb_id]: Episode[] }
//   settings  Object
//   cache     { [name]: {day, value} }
const defaults = {
  items: () => [],
  episodes: () => ({}),
  cache: () => ({}),
  settings: () => ({
    show_genre: true,
    show_date: true,
    episode_spoiler_protection: true,
    show_watchlist_everywhere: false,
    show_ratings: 'always',
    refresh_automatically: false,
    daily_reminder: false,
    weekly_reminder: false
  })
};

let connection;

function open() {
  return connection = connection || new Promise((resolve, reject) => {
    const request = indexedDB.open('flox', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('tables');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      connection = null;
      reject(request.error);
    };
  });
}

/**
 * Load tables, hand them to `callback` and (for writes) save them again. Everything
 * happens in one transaction, so several open tabs can't overwrite each other.
 * `callback` has to be synchronous.
 */
async function transaction(mode, names, callback) {
  const db = await open();

  return new Promise((resolve, reject) => {
    const tx = db.transaction('tables', mode);
    const store = tx.objectStore('tables');
    const tables = {};
    let pending = names.length;
    let result;

    tx.oncomplete = () => resolve(result);
    tx.onerror = tx.onabort = () => reject(failure || tx.error || new Error('Speichern fehlgeschlagen'));
    let failure;

    names.forEach(name => {
      const request = store.get(name);

      request.onsuccess = () => {
        tables[name] = name === 'settings'
          ? { ...defaults.settings(), ...request.result }
          : request.result || defaults[name]();

        if(--pending) return;

        try {
          result = callback(tables);
          if(mode === 'readwrite') names.forEach(key => store.put(tables[key], key));
        } catch(error) {
          failure = error;
          tx.abort();
        }
      };
    });
  });
}

export const read = (names, callback) => transaction('readonly', names, callback);
export const write = (names, callback) => transaction('readwrite', names, callback);
