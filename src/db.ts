import { DEFAULT_SETTINGS, SEED_CATEGORIES, SEED_PRODUCTS, buildSeedActiveList, buildSeedHistory } from './data/seed';
import type { BackupData, Category, DismissedEntry, HistoryList, ListItem, Product, Settings } from './types';

const DB_NAME = 'mana-sarukulu-db';
const DB_VERSION = 1;
const STORE_KV = 'kv';
const FALLBACK_KEY = 'mana-sarukulu-state-v1';

export interface AppData {
  settings: Settings;
  categories: Category[];
  products: Product[];
  activeList: ListItem[];
  history: HistoryList[];
  dismissed: DismissedEntry[];
}

function defaultData(): AppData {
  return {
    settings: { ...DEFAULT_SETTINGS },
    categories: SEED_CATEGORIES.map((c) => ({ ...c })),
    products: SEED_PRODUCTS.map((p) => ({ ...p })),
    activeList: buildSeedActiveList(),
    history: buildSeedHistory(),
    dismissed: [],
  };
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDB(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_KV)) {
          db.createObjectStore(STORE_KV);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDB();
  if (!db) return undefined;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readonly');
      const store = tx.objectStore(STORE_KV);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

async function idbSet<T>(key: string, value: T): Promise<boolean> {
  const db = await openDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.objectStore(STORE_KV).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function mergeNewSeedProducts(existing: Product[]): Product[] {
  const seedMap = new Map(SEED_PRODUCTS.map((p) => [p.id, p]));
  const updated = existing.map((p) => {
    const seed = seedMap.get(p.id);
    if (seed && (!p.brands || p.brands.length === 0) && seed.brands && seed.brands.length > 0) {
      return { ...p, brands: [...seed.brands] };
    }
    return p;
  });
  const existingIds = new Set(updated.map((p) => p.id));
  const extras = SEED_PRODUCTS.filter((p) => !existingIds.has(p.id)).map((p) => ({ ...p }));
  return extras.length > 0 ? [...updated, ...extras] : updated;
}

export async function loadAppData(): Promise<AppData> {
  const stored = await idbGet<AppData>('state');
  if (stored && stored.settings && Array.isArray(stored.products)) {
    const mergedProducts =
      stored.products.length > 0 ? mergeNewSeedProducts(stored.products) : SEED_PRODUCTS;
    return {
      settings: { ...DEFAULT_SETTINGS, ...stored.settings },
      categories: Array.isArray(stored.categories) && stored.categories.length > 0 ? stored.categories : SEED_CATEGORIES,
      products: mergedProducts,
      activeList: Array.isArray(stored.activeList) ? stored.activeList : [],
      history: Array.isArray(stored.history) ? stored.history : [],
      dismissed: Array.isArray(stored.dismissed) ? stored.dismissed : [],
    };
  }

  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData;
      if (parsed && parsed.settings && Array.isArray(parsed.products)) {
        return {
          settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
          categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : SEED_CATEGORIES,
          products: parsed.products,
          activeList: Array.isArray(parsed.activeList) ? parsed.activeList : [],
          history: Array.isArray(parsed.history) ? parsed.history : [],
          dismissed: Array.isArray(parsed.dismissed) ? parsed.dismissed : [],
        };
      }
    }
  } catch {
    // ignore corrupted localStorage
  }

  const initial = defaultData();
  await saveAppData(initial);
  return initial;
}

export async function saveAppData(data: AppData): Promise<void> {
  const saved = await idbSet('state', data);
  if (!saved) {
    try {
      localStorage.setItem(FALLBACK_KEY, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }
}

export function buildBackup(data: AppData): BackupData {
  return {
    app: 'mana-sarukulu',
    version: 1,
    exportedAt: Date.now(),
    settings: data.settings,
    categories: data.categories,
    products: data.products,
    activeList: data.activeList,
    history: data.history,
    dismissed: data.dismissed,
  };
}

export function parseBackup(jsonText: string): AppData | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<BackupData>;
    if (!parsed || parsed.app !== 'mana-sarukulu') return null;
    if (!Array.isArray(parsed.products) || !Array.isArray(parsed.categories)) return null;
    return {
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      categories: parsed.categories,
      products: parsed.products,
      activeList: Array.isArray(parsed.activeList) ? parsed.activeList : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      dismissed: Array.isArray(parsed.dismissed) ? parsed.dismissed : [],
    };
  } catch {
    return null;
  }
}
