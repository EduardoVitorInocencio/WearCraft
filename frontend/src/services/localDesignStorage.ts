import {
  assertMockModeAllowed,
  type ResolvedApiModeConfig,
} from '../config/apiMode.ts';
import {
  validateAssetUpload,
  validateDesignInput,
} from '../mocks/handlers/contractValidator.ts';
import {
  DESIGN_SCHEMA_VERSION,
  GARMENT_REGIONS,
} from '../types/api.ts';
import type {
  DesignConfiguration,
  Id,
} from '../types/api.ts';
import {
  LOCAL_DB_NAME,
  LOCAL_DB_VERSION,
  LOCAL_STORE_NAMES,
  LocalStorageError,
  runLocalSchemaMigrations,
  type LocalAssetLifecycleStatus,
  type LocalAssetRecord,
  type LocalAssetSource,
  type LocalDesignRecord,
  type LocalDraftImportPlan,
  type LocalMetaRecord,
  type LocalMockSessionMarker,
  type LocalStoreName,
  type SchemaIndexSpec,
} from './localStorageSchema.ts';

const MOCK_SESSION_META_KEY = 'mockSession' as const;

export interface LocalDbTransaction {
  get<T>(store: LocalStoreName, key: string): Promise<T | undefined>;
  getAll<T>(store: LocalStoreName): Promise<T[]>;
  put<T extends Record<string, unknown>>(store: LocalStoreName, value: T): Promise<void>;
  delete(store: LocalStoreName, key: string): Promise<void>;
}

export interface LocalDbDriver {
  readonly dbName: string;
  getVersion(): number;
  getIndexes(store: LocalStoreName): string[];
  open(targetVersion?: number, nowIso?: string): Promise<void>;
  runTransaction<T>(
    stores: readonly LocalStoreName[],
    mode: 'readonly' | 'readwrite',
    fn: (tx: LocalDbTransaction) => Promise<T> | T,
  ): Promise<T>;
  getApproximateUsageBytes(): Promise<number>;
}

export interface InMemoryDriverOptions {
  initialVersion?: number;
  quotaBytes?: number;
  seedStores?: Partial<Record<LocalStoreName, Array<Record<string, unknown>>>>;
}

function cloneRecord<T>(value: T): T {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  if (value instanceof Blob) {
    return value.slice(0, value.size, value.type) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => cloneRecord(item)) as unknown as T;
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    out[k] = cloneRecord(v);
  }
  return out as T;
}

function estimateRecordBytes(record: Record<string, unknown>): number {
  let bytes = 0;
  for (const [k, v] of Object.entries(record)) {
    bytes += k.length * 2;
    if (v instanceof Blob) {
      bytes += v.size;
    } else if (v !== undefined) {
      bytes += JSON.stringify(v).length;
    }
  }
  return bytes;
}

function computeTotalBytes(
  tables: Map<LocalStoreName, Map<string, Record<string, unknown>>>,
): number {
  let total = 0;
  for (const store of tables.values()) {
    for (const record of store.values()) {
      total += estimateRecordBytes(record);
    }
  }
  return total;
}

/**
 * Contract-compliant in-memory IndexedDB driver with transactional rollback,
 * quota enforcement, index tracking, and versioned schema upgrades.
 */
export function createInMemoryLocalDbDriver(
  options: InMemoryDriverOptions = {},
): LocalDbDriver {
  let version = options.initialVersion ?? 0;
  const quotaBytes = options.quotaBytes ?? Number.POSITIVE_INFINITY;
  const keyPaths = new Map<LocalStoreName, string>();
  const indexes = new Map<LocalStoreName, Set<string>>();
  let tables = new Map<LocalStoreName, Map<string, Record<string, unknown>>>();

  // Initialize pre-seeded stores when simulating an existing older database (e.g. v1 -> v2)
  if (version > 0) {
    keyPaths.set(LOCAL_STORE_NAMES.designs, 'id');
    keyPaths.set(LOCAL_STORE_NAMES.assets, 'id');
    keyPaths.set(LOCAL_STORE_NAMES.meta, 'key');
    indexes.set(LOCAL_STORE_NAMES.designs, new Set(['by_updatedAt']));
    indexes.set(LOCAL_STORE_NAMES.assets, new Set(['by_source']));
    indexes.set(LOCAL_STORE_NAMES.meta, new Set());
    tables.set(LOCAL_STORE_NAMES.designs, new Map());
    tables.set(LOCAL_STORE_NAMES.assets, new Map());
    tables.set(LOCAL_STORE_NAMES.meta, new Map());

    if (options.seedStores) {
      for (const [storeName, records] of Object.entries(options.seedStores)) {
        const store = storeName as LocalStoreName;
        const map = tables.get(store);
        const keyPath = keyPaths.get(store);
        if (map && keyPath && records) {
          for (const rec of records) {
            const key = String(rec[keyPath]);
            map.set(key, cloneRecord(rec));
          }
        }
      }
    }
  }

  function snapshotTables(): Map<LocalStoreName, Map<string, Record<string, unknown>>> {
    const snap = new Map<LocalStoreName, Map<string, Record<string, unknown>>>();
    for (const [name, map] of tables.entries()) {
      const copy = new Map<string, Record<string, unknown>>();
      for (const [k, v] of map.entries()) {
        copy.set(k, cloneRecord(v));
      }
      snap.set(name, copy);
    }
    return snap;
  }

  return {
    dbName: LOCAL_DB_NAME,

    getVersion() {
      return version;
    },

    getIndexes(store: LocalStoreName) {
      return [...(indexes.get(store) ?? [])];
    },

    async open(
      targetVersion: number = LOCAL_DB_VERSION,
      nowIso: string = new Date().toISOString(),
    ) {
      if (version === targetVersion && tables.size > 0) {
        return;
      }

      const backupTables = snapshotTables();
      const backupIndexes = new Map<LocalStoreName, Set<string>>();
      for (const [k, v] of indexes.entries()) {
        backupIndexes.set(k, new Set(v));
      }
      const backupKeyPaths = new Map(keyPaths);

      try {
        runLocalSchemaMigrations(
          {
            ensureStore(name, keyPath) {
              keyPaths.set(name, keyPath);
              if (!tables.has(name)) tables.set(name, new Map());
              if (!indexes.has(name)) indexes.set(name, new Set());
            },
            ensureIndex(store, spec: SchemaIndexSpec) {
              if (!indexes.has(store)) indexes.set(store, new Set());
              indexes.get(store)!.add(spec.name);
            },
            transformAll(store, updater) {
              const map = tables.get(store);
              if (!map) return;
              for (const [k, record] of map.entries()) {
                map.set(k, updater(cloneRecord(record) as never));
              }
            },
            putMeta(record) {
              const map = tables.get(LOCAL_STORE_NAMES.meta);
              if (map) {
                map.set(record.key, cloneRecord(record) as unknown as Record<string, unknown>);
              }
            },
          },
          version,
          targetVersion,
          nowIso,
        );
        version = targetVersion;
      } catch (err) {
        tables = backupTables;
        indexes.clear();
        for (const [k, v] of backupIndexes.entries()) indexes.set(k, v);
        keyPaths.clear();
        for (const [k, v] of backupKeyPaths.entries()) keyPaths.set(k, v);
        throw err;
      }
    },

    async runTransaction<T>(
      stores: readonly LocalStoreName[],
      mode: 'readonly' | 'readwrite',
      fn: (tx: LocalDbTransaction) => Promise<T> | T,
    ): Promise<T> {
      for (const store of stores) {
        if (!tables.has(store)) {
          throw new LocalStorageError(
            'STORAGE_UNAVAILABLE',
            `Local store "${store}" is not initialized. Call initialize() first.`,
          );
        }
      }

      const workingTables = mode === 'readwrite' ? snapshotTables() : tables;

      const tx: LocalDbTransaction = {
        async get<TRec>(store: LocalStoreName, key: string) {
          const rec = workingTables.get(store)?.get(key);
          return rec ? (cloneRecord(rec) as unknown as TRec) : undefined;
        },
        async getAll<TRec>(store: LocalStoreName) {
          const map = workingTables.get(store);
          if (!map) return [];
          return [...map.values()].map((rec) => cloneRecord(rec) as unknown as TRec);
        },
        async put<TRec extends Record<string, unknown>>(store: LocalStoreName, value: TRec) {
          if (mode !== 'readwrite') {
            throw new LocalStorageError(
              'TRANSACTION_ABORTED',
              'Cannot write inside a readonly transaction.',
            );
          }
          const keyPath = keyPaths.get(store) ?? 'id';
          const key = String(value[keyPath]);
          const map = workingTables.get(store)!;
          map.set(key, cloneRecord(value));

          const projectedBytes = computeTotalBytes(workingTables);
          if (projectedBytes > quotaBytes) {
            throw new LocalStorageError(
              'QUOTA_EXCEEDED',
              'Local browser storage quota exceeded. Export or delete older drafts to free space.',
              { projectedBytes, quotaBytes },
            );
          }
        },
        async delete(store: LocalStoreName, key: string) {
          if (mode !== 'readwrite') {
            throw new LocalStorageError(
              'TRANSACTION_ABORTED',
              'Cannot delete inside a readonly transaction.',
            );
          }
          workingTables.get(store)?.delete(key);
        },
      };

      const result = await fn(tx);
      if (mode === 'readwrite') {
        tables = workingTables;
      }
      return result;
    },

    async getApproximateUsageBytes() {
      return computeTotalBytes(tables);
    },
  };
}

function mapDomError(err: unknown): LocalStorageError {
  if (err instanceof LocalStorageError) return err;
  const name =
    typeof err === 'object' && err !== null && 'name' in err
      ? String((err as { name: unknown }).name)
      : '';
  if (name === 'QuotaExceededError') {
    return new LocalStorageError(
      'QUOTA_EXCEEDED',
      'Local browser storage quota exceeded. Export or delete older drafts to free space.',
    );
  }
  if (name === 'VersionError') {
    return new LocalStorageError(
      'UNSUPPORTED_SCHEMA_DOWNGRADE',
      'Stored local database version is newer than the current application schema.',
    );
  }
  return new LocalStorageError(
    'TRANSACTION_ABORTED',
    err instanceof Error ? err.message : 'Local storage operation failed.',
  );
}

/**
 * Browser IndexedDB driver wrapping the standard `IDBFactory` (`globalThis.indexedDB`).
 */
export function createBrowserIndexedDbDriver(
  idbFactory: IDBFactory | undefined = globalThis.indexedDB,
): LocalDbDriver {
  let db: IDBDatabase | null = null;

  return {
    dbName: LOCAL_DB_NAME,

    getVersion() {
      return db?.version ?? 0;
    },

    getIndexes(store: LocalStoreName) {
      if (!db || !db.objectStoreNames.contains(store)) return [];
      const tx = db.transaction(store, 'readonly');
      return Array.from(tx.objectStore(store).indexNames);
    },

    async open(
      targetVersion: number = LOCAL_DB_VERSION,
      nowIso: string = new Date().toISOString(),
    ) {
      if (!idbFactory) {
        throw new LocalStorageError(
          'STORAGE_UNAVAILABLE',
          'IndexedDB is not available in this browser environment.',
        );
      }

      db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = idbFactory.open(LOCAL_DB_NAME, targetVersion);
        request.onupgradeneeded = (event) => {
          const upgradedDb = request.result;
          const upgradeTx = request.transaction;
          if (!upgradeTx) return;
          try {
            runLocalSchemaMigrations(
              {
                ensureStore(name, keyPath) {
                  if (!upgradedDb.objectStoreNames.contains(name)) {
                    upgradedDb.createObjectStore(name, { keyPath });
                  }
                },
                ensureIndex(store, spec) {
                  const objectStore = upgradeTx.objectStore(store);
                  if (!objectStore.indexNames.contains(spec.name)) {
                    objectStore.createIndex(spec.name, spec.keyPath, {
                      unique: spec.unique ?? false,
                    });
                  }
                },
                transformAll(store, updater) {
                  const objectStore = upgradeTx.objectStore(store);
                  const cursorReq = objectStore.openCursor();
                  cursorReq.onsuccess = () => {
                    const cursor = cursorReq.result;
                    if (!cursor) return;
                    const updated = updater(cursor.value as never);
                    cursor.update(updated);
                    cursor.continue();
                  };
                },
                putMeta(record) {
                  upgradeTx.objectStore(LOCAL_STORE_NAMES.meta).put(record);
                },
              },
              event.oldVersion,
              targetVersion,
              nowIso,
            );
          } catch (err) {
            upgradeTx.abort();
            reject(mapDomError(err));
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(mapDomError(request.error));
      });
    },

    async runTransaction<T>(
      stores: readonly LocalStoreName[],
      mode: 'readonly' | 'readwrite',
      fn: (tx: LocalDbTransaction) => Promise<T> | T,
    ): Promise<T> {
      if (!db) {
        throw new LocalStorageError(
          'STORAGE_UNAVAILABLE',
          'Local database is not open. Call initialize() first.',
        );
      }

      const idbTx = db.transaction([...stores], mode);
      const wrapRequest = <R>(req: IDBRequest<R>): Promise<R> =>
        new Promise<R>((resolve, reject) => {
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(mapDomError(req.error));
        });

      const txAdapter: LocalDbTransaction = {
        get: <TRec>(store: LocalStoreName, key: string) =>
          wrapRequest<TRec | undefined>(idbTx.objectStore(store).get(key)),
        getAll: <TRec>(store: LocalStoreName) =>
          wrapRequest<TRec[]>(idbTx.objectStore(store).getAll()),
        put: async (store, value) => {
          await wrapRequest(idbTx.objectStore(store).put(value));
        },
        delete: async (store, key) => {
          await wrapRequest(idbTx.objectStore(store).delete(key));
        },
      };

      try {
        const result = await fn(txAdapter);
        await new Promise<void>((resolve, reject) => {
          idbTx.oncomplete = () => resolve();
          idbTx.onerror = () => reject(mapDomError(idbTx.error));
          idbTx.onabort = () => reject(mapDomError(idbTx.error));
        });
        return result;
      } catch (err) {
        try {
          idbTx.abort();
        } catch {
          // Ignore if transaction already completed/aborted
        }
        throw mapDomError(err);
      }
    },

    async getApproximateUsageBytes() {
      if (!db) return 0;
      const designs = await this.runTransaction(
        [LOCAL_STORE_NAMES.designs],
        'readonly',
        (tx) => tx.getAll<Record<string, unknown>>(LOCAL_STORE_NAMES.designs),
      );
      const assets = await this.runTransaction(
        [LOCAL_STORE_NAMES.assets],
        'readonly',
        (tx) => tx.getAll<Record<string, unknown>>(LOCAL_STORE_NAMES.assets),
      );
      return (
        designs.reduce((acc, r) => acc + estimateRecordBytes(r), 0) +
        assets.reduce((acc, r) => acc + estimateRecordBytes(r), 0)
      );
    },
  };
}

export interface SaveLocalDesignInput {
  id?: Id;
  name: string;
  expectedRevision?: number;
  configuration: DesignConfiguration;
  thumbnailAssetId?: Id | null;
}

export interface SaveLocalAssetInput {
  id?: Id;
  source: LocalAssetSource;
  blob: Blob;
  lifecycleStatus?: LocalAssetLifecycleStatus;
  expiresAt?: string | null;
}

export interface LocalDesignStorageOptions {
  supportedMaterialIds?: readonly string[];
}

export interface LocalDesignStorage {
  readonly driver: LocalDbDriver;
  initialize(nowIso?: string): Promise<void>;
  getSchemaVersion(): Promise<number>;

  saveDesign(input: SaveLocalDesignInput, nowIso?: string): Promise<LocalDesignRecord>;
  getDesign(id: Id): Promise<LocalDesignRecord | undefined>;
  listDesigns(): Promise<LocalDesignRecord[]>;
  renameDesign(
    id: Id,
    name: string,
    expectedRevision?: number,
    nowIso?: string,
  ): Promise<LocalDesignRecord>;
  duplicateDesign(id: Id, nowIso?: string): Promise<LocalDesignRecord>;
  deleteDesign(id: Id): Promise<void>;

  saveAsset(input: SaveLocalAssetInput, nowIso?: string): Promise<LocalAssetRecord>;
  getAsset(id: Id): Promise<LocalAssetRecord | undefined>;
  activatePendingAsset(assetId: Id): Promise<LocalAssetRecord>;
  deleteAsset(assetId: Id): Promise<void>;
  reconcileExpiredOrOrphanAssets(nowIso?: string): Promise<Id[]>;

  prepareDraftImportPlan(designId: Id): Promise<LocalDraftImportPlan>;
  markDesignImported(
    designId: Id,
    remoteDesignId: Id,
    importToken: string,
    nowIso?: string,
  ): Promise<LocalDesignRecord>;

  saveMockSession(
    marker: Omit<LocalMockSessionMarker, 'isSimulated' | 'label'>,
    apiModeConfig: ResolvedApiModeConfig,
  ): Promise<LocalMockSessionMarker>;
  getMockSession(
    apiModeConfig: ResolvedApiModeConfig,
  ): Promise<LocalMockSessionMarker | null>;
  clearMockSession(): Promise<void>;
}

function collectReferencedAssetIds(design: LocalDesignRecord): Set<Id> {
  const ids = new Set<Id>();
  if (design.thumbnailAssetId) {
    ids.add(design.thumbnailAssetId);
  }
  if (
    design.configuration.pattern &&
    typeof design.configuration.pattern.assetId === 'string'
  ) {
    ids.add(design.configuration.pattern.assetId);
  }
  for (const print of design.configuration.prints) {
    if (typeof print.assetId === 'string') {
      ids.add(print.assetId);
    }
  }
  return ids;
}

export function createLocalDesignStorage(
  driver: LocalDbDriver,
  options: LocalDesignStorageOptions = {},
): LocalDesignStorage {
  let seq = 1;
  const nextLocalId = (prefix: 'local-design' | 'local-asset' | 'import') => {
    seq += 1;
    return `${prefix}-${String(seq).padStart(4, '0')}`;
  };

  return {
    driver,

    async initialize(nowIso?: string) {
      await driver.open(LOCAL_DB_VERSION, nowIso);
    },

    async getSchemaVersion() {
      return driver.runTransaction([LOCAL_STORE_NAMES.meta], 'readonly', async (tx) => {
        const meta = await tx.get<LocalMetaRecord>(
          LOCAL_STORE_NAMES.meta,
          'schemaVersion',
        );
        return typeof meta?.value === 'number' ? meta.value : driver.getVersion();
      });
    },

    async saveDesign(
      input: SaveLocalDesignInput,
      nowIso: string = new Date().toISOString(),
    ): Promise<LocalDesignRecord> {
      const validated = validateDesignInput(
        {
          name: input.name,
          ...(input.expectedRevision !== undefined
            ? { expectedRevision: input.expectedRevision }
            : {}),
          configuration: input.configuration,
        },
        {
          supportedRegions: GARMENT_REGIONS,
          supportedMaterialIds: options.supportedMaterialIds,
        },
      );
      if (!validated.ok) {
        throw new LocalStorageError(
          'VALIDATION_ERROR',
          validated.error.message,
          validated.error.details,
        );
      }

      return driver.runTransaction(
        [LOCAL_STORE_NAMES.designs, LOCAL_STORE_NAMES.assets],
        'readwrite',
        async (tx) => {
          const id = input.id ?? nextLocalId('local-design');
          const existing = await tx.get<LocalDesignRecord>(LOCAL_STORE_NAMES.designs, id);

          if (
            existing &&
            input.expectedRevision !== undefined &&
            input.expectedRevision !== existing.revision
          ) {
            throw new LocalStorageError(
              'REVISION_CONFLICT',
              'Local design revision mismatch; refresh before saving.',
              {
                expectedRevision: input.expectedRevision,
                currentRevision: existing.revision,
              },
            );
          }

          const candidate: LocalDesignRecord = {
            id,
            name: validated.value.name,
            revision: existing ? existing.revision + 1 : 1,
            schemaVersion: DESIGN_SCHEMA_VERSION,
            configuration: cloneRecord(validated.value.configuration),
            thumbnailAssetId:
              input.thumbnailAssetId !== undefined
                ? input.thumbnailAssetId
                : (existing?.thumbnailAssetId ?? null),
            createdAt: existing?.createdAt ?? nowIso,
            updatedAt: nowIso,
            importStatus: existing?.importStatus ?? 'local_only',
            ...(existing?.remoteDesignId ? { remoteDesignId: existing.remoteDesignId } : {}),
            ...(existing?.importToken ? { importToken: existing.importToken } : {}),
          };

          // Ensure every asset referenced by the design exists locally
          for (const assetId of collectReferencedAssetIds(candidate)) {
            const asset = await tx.get<LocalAssetRecord>(LOCAL_STORE_NAMES.assets, assetId);
            if (!asset) {
              throw new LocalStorageError(
                'VALIDATION_ERROR',
                `Referenced local asset "${assetId}" does not exist.`,
                { assetId },
              );
            }
          }

          await tx.put(
            LOCAL_STORE_NAMES.designs,
            candidate as unknown as Record<string, unknown>,
          );
          return cloneRecord(candidate);
        },
      );
    },

    async getDesign(id: Id) {
      return driver.runTransaction([LOCAL_STORE_NAMES.designs], 'readonly', (tx) =>
        tx.get<LocalDesignRecord>(LOCAL_STORE_NAMES.designs, id),
      );
    },

    async listDesigns() {
      const designs = await driver.runTransaction(
        [LOCAL_STORE_NAMES.designs],
        'readonly',
        (tx) => tx.getAll<LocalDesignRecord>(LOCAL_STORE_NAMES.designs),
      );
      return designs.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },

    async renameDesign(
      id: Id,
      name: string,
      expectedRevision?: number,
      nowIso: string = new Date().toISOString(),
    ) {
      const existing = await this.getDesign(id);
      if (!existing) {
        throw new LocalStorageError('NOT_FOUND', `Local design "${id}" was not found.`);
      }
      return this.saveDesign(
        {
          id,
          name,
          expectedRevision: expectedRevision ?? existing.revision,
          configuration: existing.configuration,
          thumbnailAssetId: existing.thumbnailAssetId,
        },
        nowIso,
      );
    },

    async duplicateDesign(id: Id, nowIso: string = new Date().toISOString()) {
      const existing = await this.getDesign(id);
      if (!existing) {
        throw new LocalStorageError('NOT_FOUND', `Local design "${id}" was not found.`);
      }
      return this.saveDesign(
        {
          name: `${existing.name} (Copy)`,
          configuration: cloneRecord(existing.configuration),
          thumbnailAssetId: existing.thumbnailAssetId,
        },
        nowIso,
      );
    },

    async deleteDesign(id: Id) {
      await driver.runTransaction([LOCAL_STORE_NAMES.designs], 'readwrite', async (tx) => {
        const existing = await tx.get<LocalDesignRecord>(LOCAL_STORE_NAMES.designs, id);
        if (!existing) {
          throw new LocalStorageError('NOT_FOUND', `Local design "${id}" was not found.`);
        }
        await tx.delete(LOCAL_STORE_NAMES.designs, id);
      });
    },

    async saveAsset(
      input: SaveLocalAssetInput,
      nowIso: string = new Date().toISOString(),
    ): Promise<LocalAssetRecord> {
      const validated = validateAssetUpload({
        mime: input.blob.type,
        sizeBytes: input.blob.size,
      });
      if (!validated.ok) {
        throw new LocalStorageError(
          validated.status === 413 ? 'PAYLOAD_TOO_LARGE' : 'VALIDATION_ERROR',
          validated.error.message,
          validated.error.details,
        );
      }

      const record: LocalAssetRecord = {
        id: input.id ?? nextLocalId('local-asset'),
        mime: validated.value.mime,
        sizeBytes: validated.value.sizeBytes,
        source: input.source,
        blob: input.blob,
        createdAt: nowIso,
        lifecycleStatus: input.lifecycleStatus ?? 'active',
        expiresAt: input.expiresAt ?? null,
      };

      await driver.runTransaction([LOCAL_STORE_NAMES.assets], 'readwrite', async (tx) => {
        await tx.put(
          LOCAL_STORE_NAMES.assets,
          record as unknown as Record<string, unknown>,
        );
      });
      return cloneRecord(record);
    },

    async getAsset(id: Id) {
      return driver.runTransaction([LOCAL_STORE_NAMES.assets], 'readonly', (tx) =>
        tx.get<LocalAssetRecord>(LOCAL_STORE_NAMES.assets, id),
      );
    },

    async activatePendingAsset(assetId: Id) {
      return driver.runTransaction([LOCAL_STORE_NAMES.assets], 'readwrite', async (tx) => {
        const asset = await tx.get<LocalAssetRecord>(LOCAL_STORE_NAMES.assets, assetId);
        if (!asset) {
          throw new LocalStorageError('NOT_FOUND', `Local asset "${assetId}" was not found.`);
        }
        const updated: LocalAssetRecord = {
          ...asset,
          lifecycleStatus: 'active',
          expiresAt: null,
        };
        await tx.put(
          LOCAL_STORE_NAMES.assets,
          updated as unknown as Record<string, unknown>,
        );
        return cloneRecord(updated);
      });
    },

    async deleteAsset(assetId: Id) {
      await driver.runTransaction(
        [LOCAL_STORE_NAMES.designs, LOCAL_STORE_NAMES.assets],
        'readwrite',
        async (tx) => {
          const asset = await tx.get<LocalAssetRecord>(LOCAL_STORE_NAMES.assets, assetId);
          if (!asset) {
            throw new LocalStorageError(
              'NOT_FOUND',
              `Local asset "${assetId}" was not found.`,
            );
          }

          const designs = await tx.getAll<LocalDesignRecord>(LOCAL_STORE_NAMES.designs);
          for (const design of designs) {
            if (collectReferencedAssetIds(design).has(assetId)) {
              throw new LocalStorageError(
                'ASSET_IN_USE',
                `Local asset "${assetId}" is still referenced by design "${design.id}".`,
                { assetId, designId: design.id },
              );
            }
          }

          await tx.delete(LOCAL_STORE_NAMES.assets, assetId);
        },
      );
    },

    async reconcileExpiredOrOrphanAssets(
      nowIso: string = new Date().toISOString(),
    ): Promise<Id[]> {
      return driver.runTransaction(
        [LOCAL_STORE_NAMES.designs, LOCAL_STORE_NAMES.assets],
        'readwrite',
        async (tx) => {
          const designs = await tx.getAll<LocalDesignRecord>(LOCAL_STORE_NAMES.designs);
          const referenced = new Set<Id>();
          for (const design of designs) {
            for (const assetId of collectReferencedAssetIds(design)) {
              referenced.add(assetId);
            }
          }

          const assets = await tx.getAll<LocalAssetRecord>(LOCAL_STORE_NAMES.assets);
          const removed: Id[] = [];

          for (const asset of assets) {
            if (referenced.has(asset.id)) continue;
            const isExpiredPending =
              asset.lifecycleStatus === 'pending_proposal' &&
              asset.expiresAt !== null &&
              asset.expiresAt <= nowIso;
            const isOrphaned = asset.lifecycleStatus === 'orphaned';
            if (isExpiredPending || isOrphaned) {
              await tx.delete(LOCAL_STORE_NAMES.assets, asset.id);
              removed.push(asset.id);
            }
          }

          return removed;
        },
      );
    },

    async prepareDraftImportPlan(designId: Id): Promise<LocalDraftImportPlan> {
      return driver.runTransaction(
        [LOCAL_STORE_NAMES.designs, LOCAL_STORE_NAMES.assets],
        'readwrite',
        async (tx) => {
          const design = await tx.get<LocalDesignRecord>(
            LOCAL_STORE_NAMES.designs,
            designId,
          );
          if (!design) {
            throw new LocalStorageError(
              'NOT_FOUND',
              `Local design "${designId}" was not found.`,
            );
          }

          const importToken = design.importToken ?? nextLocalId('import');
          if (!design.importToken) {
            await tx.put(LOCAL_STORE_NAMES.designs, {
              ...design,
              importToken,
            } as unknown as Record<string, unknown>);
          }

          const assetIds = collectReferencedAssetIds(design);
          const assets: LocalDraftImportPlan['assets'] = [];
          for (const assetId of assetIds) {
            const asset = await tx.get<LocalAssetRecord>(LOCAL_STORE_NAMES.assets, assetId);
            if (!asset) {
              throw new LocalStorageError(
                'VALIDATION_ERROR',
                `Cannot prepare import: referenced asset "${assetId}" is missing.`,
                { assetId },
              );
            }
            assets.push({
              localAssetId: asset.id,
              mime: asset.mime,
              sizeBytes: asset.sizeBytes,
              source: asset.source,
              blob: asset.blob,
            });
          }

          return {
            importToken,
            localDesignId: design.id,
            designName: design.name,
            configuration: cloneRecord(design.configuration),
            thumbnailAssetId: design.thumbnailAssetId,
            assets,
          };
        },
      );
    },

    async markDesignImported(
      designId: Id,
      remoteDesignId: Id,
      importToken: string,
      nowIso: string = new Date().toISOString(),
    ) {
      return driver.runTransaction([LOCAL_STORE_NAMES.designs], 'readwrite', async (tx) => {
        const design = await tx.get<LocalDesignRecord>(LOCAL_STORE_NAMES.designs, designId);
        if (!design) {
          throw new LocalStorageError(
            'NOT_FOUND',
            `Local design "${designId}" was not found.`,
          );
        }
        const updated: LocalDesignRecord = {
          ...design,
          importStatus: 'imported',
          remoteDesignId,
          importToken,
          updatedAt: nowIso,
        };
        await tx.put(
          LOCAL_STORE_NAMES.designs,
          updated as unknown as Record<string, unknown>,
        );
        return cloneRecord(updated);
      });
    },

    async saveMockSession(
      marker: Omit<LocalMockSessionMarker, 'isSimulated' | 'label'>,
      apiModeConfig: ResolvedApiModeConfig,
    ): Promise<LocalMockSessionMarker> {
      assertMockModeAllowed(apiModeConfig);
      const fullMarker: LocalMockSessionMarker = {
        ...marker,
        isSimulated: true,
        label: 'SIMULATED_MOCK_SESSION_DEV_ONLY',
      };
      await driver.runTransaction([LOCAL_STORE_NAMES.meta], 'readwrite', async (tx) => {
        await tx.put(LOCAL_STORE_NAMES.meta, {
          key: MOCK_SESSION_META_KEY,
          value: fullMarker,
          updatedAt: fullMarker.establishedAt,
        });
      });
      return cloneRecord(fullMarker);
    },

    async getMockSession(
      apiModeConfig: ResolvedApiModeConfig,
    ): Promise<LocalMockSessionMarker | null> {
      if (!apiModeConfig.allowMockAuth || apiModeConfig.isProduction) {
        return null;
      }
      return driver.runTransaction([LOCAL_STORE_NAMES.meta], 'readonly', async (tx) => {
        const meta = await tx.get<LocalMetaRecord>(
          LOCAL_STORE_NAMES.meta,
          MOCK_SESSION_META_KEY,
        );
        return meta ? (cloneRecord(meta.value) as LocalMockSessionMarker) : null;
      });
    },

    async clearMockSession() {
      await driver.runTransaction([LOCAL_STORE_NAMES.meta], 'readwrite', async (tx) => {
        await tx.delete(LOCAL_STORE_NAMES.meta, MOCK_SESSION_META_KEY);
      });
    },
  };
}
