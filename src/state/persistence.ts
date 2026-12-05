import type { Configuration } from '../types/catalog';
import type { CatalogIndex } from '../domain/catalogIndex';
import { isRecord, sanitizeConfiguration } from '../domain/sanitize';

export const STORAGE_KEY = 'secure-bundle-builder:saved-system';
const SCHEMA_VERSION = 1;

interface SavedSystemV1 {
  version: typeof SCHEMA_VERSION;
  savedAt: string;
  catalogVersion: number;
  configuration: Configuration;
}

export type SaveResult = { ok: true; savedAt: Date } | { ok: false; error: string };

export interface LoadedSystem {
  configuration: Configuration;
  savedAt: Date | null;
}

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    // Accessing localStorage throws when storage is blocked (e.g. some privacy modes).
    return null;
  }
}

export function saveSystem(configuration: Configuration, index: CatalogIndex): SaveResult {
  const storage = getStorage();
  if (!storage) return { ok: false, error: 'Saving is unavailable in this browser.' };
  const savedAt = new Date();
  const payload: SavedSystemV1 = {
    version: SCHEMA_VERSION,
    savedAt: savedAt.toISOString(),
    catalogVersion: index.catalog.version,
    configuration,
  };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, savedAt };
  } catch {
    return { ok: false, error: 'We couldn’t save your system. Storage may be full or disabled.' };
  }
}

/** Returns the saved system, or null when nothing (valid) has been saved. */
export function loadSavedSystem(index: CatalogIndex): LoadedSystem | null {
  const storage = getStorage();
  if (!storage) return null;
  let parsed: unknown;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(parsed) || parsed.version !== SCHEMA_VERSION) return null;
  if (!isRecord(parsed.configuration)) return null;

  const savedAt = typeof parsed.savedAt === 'string' ? new Date(parsed.savedAt) : null;
  return {
    configuration: sanitizeConfiguration(parsed.configuration, index),
    savedAt: savedAt && !Number.isNaN(savedAt.getTime()) ? savedAt : null,
  };
}

/** Initial state: the saved system if there is one, otherwise the catalog's default. */
export function initialConfiguration(index: CatalogIndex): LoadedSystem & { restored: boolean } {
  const saved = loadSavedSystem(index);
  if (saved) return { ...saved, restored: true };
  return {
    configuration: sanitizeConfiguration(index.catalog.defaultConfiguration, index),
    savedAt: null,
    restored: false,
  };
}
