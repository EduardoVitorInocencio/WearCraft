import { DESIGN_SCHEMA_VERSION } from '../types/api.ts';
import type {
  AllowedImageMime,
  DesignConfiguration,
  Id,
} from '../types/api.ts';

export const LOCAL_DB_NAME = 'wearcraft_local' as const;
export const LOCAL_DB_VERSION = 2 as const;

export const LOCAL_STORE_NAMES = {
  designs: 'designs',
  assets: 'assets',
  meta: 'meta',
} as const;

export type LocalStoreName =
  (typeof LOCAL_STORE_NAMES)[keyof typeof LOCAL_STORE_NAMES];

export const LOCAL_IMPORT_STATUSES = ['local_only', 'imported'] as const;
export type LocalImportStatus = (typeof LOCAL_IMPORT_STATUSES)[number];

export const LOCAL_ASSET_SOURCES = [
  'upload',
  'generated_print',
  'generated_pattern',
  'thumbnail',
] as const;
export type LocalAssetSource = (typeof LOCAL_ASSET_SOURCES)[number];

export const LOCAL_ASSET_LIFECYCLE_STATUSES = [
  'active',
  'pending_proposal',
  'orphaned',
] as const;
export type LocalAssetLifecycleStatus =
  (typeof LOCAL_ASSET_LIFECYCLE_STATUSES)[number];

export interface LocalDesignRecord {
  id: Id;
  name: string;
  revision: number;
  schemaVersion: typeof DESIGN_SCHEMA_VERSION;
  configuration: DesignConfiguration;
  thumbnailAssetId: Id | null;
  createdAt: string;
  updatedAt: string;
  importStatus: LocalImportStatus;
  remoteDesignId?: Id;
  importToken?: string;
}

export interface LocalAssetRecord {
  id: Id;
  mime: AllowedImageMime;
  sizeBytes: number;
  source: LocalAssetSource;
  blob: Blob;
  createdAt: string;
  lifecycleStatus: LocalAssetLifecycleStatus;
  expiresAt: string | null;
}

export interface LocalMetaRecord {
  key: string;
  value: unknown;
  updatedAt: string;
}

export interface LocalMockSessionMarker {
  isSimulated: true;
  label: 'SIMULATED_MOCK_SESSION_DEV_ONLY';
  userId: Id;
  email: string;
  token: string;
  establishedAt: string;
}

export interface LocalDraftImportPlan {
  importToken: string;
  localDesignId: Id;
  designName: string;
  configuration: DesignConfiguration;
  thumbnailAssetId: Id | null;
  assets: Array<{
    localAssetId: Id;
    mime: AllowedImageMime;
    sizeBytes: number;
    source: LocalAssetSource;
    blob: Blob;
  }>;
}

export const LOCAL_STORAGE_ERROR_CODES = [
  'QUOTA_EXCEEDED',
  'STORAGE_UNAVAILABLE',
  'UNSUPPORTED_SCHEMA_DOWNGRADE',
  'MIGRATION_FAILED',
  'VALIDATION_ERROR',
  'PAYLOAD_TOO_LARGE',
  'NOT_FOUND',
  'REVISION_CONFLICT',
  'ASSET_IN_USE',
  'TRANSACTION_ABORTED',
] as const;

export type LocalStorageErrorCode = (typeof LOCAL_STORAGE_ERROR_CODES)[number];

export class LocalStorageError extends Error {
  readonly code: LocalStorageErrorCode;
  readonly details?: Record<string, unknown>;

  constructor(
    code: LocalStorageErrorCode,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'LocalStorageError';
    this.code = code;
    this.details = details;
  }
}

export interface SchemaIndexSpec {
  readonly name: string;
  readonly keyPath: string;
  readonly unique?: boolean;
}

export interface SchemaStoreSpec {
  readonly name: LocalStoreName;
  readonly keyPath: string;
  readonly indexes: readonly SchemaIndexSpec[];
}

export const LOCAL_SCHEMA_SPEC_V2: readonly SchemaStoreSpec[] = [
  {
    name: LOCAL_STORE_NAMES.designs,
    keyPath: 'id',
    indexes: [
      { name: 'by_updatedAt', keyPath: 'updatedAt' },
      { name: 'by_importStatus', keyPath: 'importStatus' },
    ],
  },
  {
    name: LOCAL_STORE_NAMES.assets,
    keyPath: 'id',
    indexes: [
      { name: 'by_source', keyPath: 'source' },
      { name: 'by_status', keyPath: 'lifecycleStatus' },
      { name: 'by_expiresAt', keyPath: 'expiresAt' },
    ],
  },
  {
    name: LOCAL_STORE_NAMES.meta,
    keyPath: 'key',
    indexes: [],
  },
] as const;

export interface SchemaMigrationContext {
  ensureStore(name: LocalStoreName, keyPath: string): void;
  ensureIndex(store: LocalStoreName, index: SchemaIndexSpec): void;
  transformAll<TRecord extends Record<string, unknown>>(
    store: LocalStoreName,
    updater: (record: TRecord) => TRecord,
  ): void;
  putMeta(record: LocalMetaRecord): void;
}

/**
 * Deterministic IndexedDB schema migration runner supporting fresh installs (0 -> 2)
 * and upgrades from v1 -> v2 while rejecting unsupported downgrades without data loss.
 */
export function runLocalSchemaMigrations(
  ctx: SchemaMigrationContext,
  oldVersion: number,
  targetVersion: number = LOCAL_DB_VERSION,
  nowIso: string = new Date().toISOString(),
): void {
  if (!Number.isInteger(oldVersion) || oldVersion < 0) {
    throw new LocalStorageError(
      'MIGRATION_FAILED',
      `Invalid previous schema version: ${String(oldVersion)}.`,
      { oldVersion, targetVersion },
    );
  }

  if (oldVersion > targetVersion) {
    throw new LocalStorageError(
      'UNSUPPORTED_SCHEMA_DOWNGRADE',
      `Cannot open local database at version ${targetVersion} because stored data is at newer version ${oldVersion}.`,
      { oldVersion, targetVersion },
    );
  }

  if (oldVersion < 1 && targetVersion >= 1) {
    ctx.ensureStore(LOCAL_STORE_NAMES.designs, 'id');
    ctx.ensureIndex(LOCAL_STORE_NAMES.designs, {
      name: 'by_updatedAt',
      keyPath: 'updatedAt',
    });

    ctx.ensureStore(LOCAL_STORE_NAMES.assets, 'id');
    ctx.ensureIndex(LOCAL_STORE_NAMES.assets, {
      name: 'by_source',
      keyPath: 'source',
    });

    ctx.ensureStore(LOCAL_STORE_NAMES.meta, 'key');
    ctx.putMeta({
      key: 'schemaVersion',
      value: 1,
      updatedAt: nowIso,
    });
  }

  if (oldVersion < 2 && targetVersion >= 2) {
    ctx.ensureIndex(LOCAL_STORE_NAMES.designs, {
      name: 'by_importStatus',
      keyPath: 'importStatus',
    });
    ctx.ensureIndex(LOCAL_STORE_NAMES.assets, {
      name: 'by_status',
      keyPath: 'lifecycleStatus',
    });
    ctx.ensureIndex(LOCAL_STORE_NAMES.assets, {
      name: 'by_expiresAt',
      keyPath: 'expiresAt',
    });

    // Backfill v1 records safely without dropping existing user data
    ctx.transformAll(LOCAL_STORE_NAMES.designs, (record) => ({
      ...record,
      thumbnailAssetId:
        typeof record.thumbnailAssetId === 'string' ? record.thumbnailAssetId : null,
      importStatus:
        record.importStatus === 'imported' ? 'imported' : 'local_only',
    }));

    ctx.transformAll(LOCAL_STORE_NAMES.assets, (record) => ({
      ...record,
      lifecycleStatus:
        record.lifecycleStatus === 'pending_proposal' ||
        record.lifecycleStatus === 'orphaned'
          ? record.lifecycleStatus
          : 'active',
      expiresAt: typeof record.expiresAt === 'string' ? record.expiresAt : null,
    }));

    ctx.putMeta({
      key: 'schemaVersion',
      value: 2,
      updatedAt: nowIso,
    });
    ctx.putMeta({
      key: 'lastMigratedAt',
      value: nowIso,
      updatedAt: nowIso,
    });
  }
}
