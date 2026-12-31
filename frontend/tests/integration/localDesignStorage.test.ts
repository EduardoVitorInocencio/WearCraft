import assert from 'node:assert/strict';
import test from 'node:test';

import {
  ApiModeConfigurationError,
  resolveApiModeConfig,
} from '../../src/config/index.ts';
import {
  applyAiSimulationProfile,
  createLabeledMockAuthController,
  createMockFetch,
  createMockRuntime,
} from '../../src/mocks/handlers/index.ts';
import {
  LOCAL_DB_VERSION,
  LOCAL_STORE_NAMES,
  LocalStorageError,
  createApiClient,
  createBrowserIndexedDbDriver,
  createInMemoryLocalDbDriver,
  createLocalDesignStorage,
} from '../../src/services/index.ts';
import type { DesignConfiguration } from '../../src/types/api.ts';

function makeConfig(color = '#B96C52', printAssetId?: string): DesignConfiguration {
  return {
    schemaVersion: '1.0',
    garmentId: 'garment-tshirt-001',
    regions: {
      body: { color, materialId: 'material-cotton' },
      collar: { color: '#153D32', materialId: 'material-ribbed-knit' },
      sleeves: { color, materialId: 'material-cotton' },
    },
    pattern: null,
    prints: printAssetId
      ? [
          {
            id: 'print-local-1',
            assetId: printAssetId,
            position: 'front_center',
            scale: 1,
            rotation: 0,
            visible: true,
          },
        ]
      : [],
  };
}

function makePngBlob(size = 64): Blob {
  return new Blob([new Uint8Array(size).fill(7)], { type: 'image/png' });
}

test('IndexedDB fresh install (0 -> 2) creates stores, indexes and version metadata', async () => {
  const driver = createInMemoryLocalDbDriver();
  const storage = createLocalDesignStorage(driver);
  await storage.initialize('2026-12-31T01:00:00.000Z');

  assert.equal(driver.getVersion(), LOCAL_DB_VERSION);
  assert.equal(await storage.getSchemaVersion(), 2);
  assert.deepEqual(driver.getIndexes(LOCAL_STORE_NAMES.designs).sort(), [
    'by_importStatus',
    'by_updatedAt',
  ]);
  assert.deepEqual(driver.getIndexes(LOCAL_STORE_NAMES.assets).sort(), [
    'by_expiresAt',
    'by_source',
    'by_status',
  ]);
});

test('IndexedDB schema upgrade (v1 -> v2) preserves legacy records and backfills new fields', async () => {
  const legacyDriver = createInMemoryLocalDbDriver({
    initialVersion: 1,
    seedStores: {
      designs: [
        {
          id: 'legacy-design-1',
          name: 'Legacy Terracotta Tee',
          revision: 3,
          schemaVersion: '1.0',
          configuration: makeConfig(),
          createdAt: '2026-12-20T10:00:00.000Z',
          updatedAt: '2026-12-20T12:00:00.000Z',
        },
      ],
      assets: [
        {
          id: 'legacy-asset-1',
          mime: 'image/png',
          sizeBytes: 64,
          source: 'upload',
          blob: makePngBlob(64),
          createdAt: '2026-12-20T10:00:00.000Z',
        },
      ],
      meta: [
        {
          key: 'schemaVersion',
          value: 1,
          updatedAt: '2026-12-20T10:00:00.000Z',
        },
      ],
    },
  });

  const storage = createLocalDesignStorage(legacyDriver);
  await storage.initialize('2026-12-31T02:00:00.000Z');

  assert.equal(await storage.getSchemaVersion(), 2);
  const migratedDesign = await storage.getDesign('legacy-design-1');
  assert.ok(migratedDesign);
  assert.equal(migratedDesign.name, 'Legacy Terracotta Tee');
  assert.equal(migratedDesign.revision, 3);
  assert.equal(migratedDesign.importStatus, 'local_only');
  assert.equal(migratedDesign.thumbnailAssetId, null);

  const migratedAsset = await storage.getAsset('legacy-asset-1');
  assert.ok(migratedAsset);
  assert.equal(migratedAsset.lifecycleStatus, 'active');
  assert.equal(migratedAsset.expiresAt, null);
});

test('IndexedDB rejects unsupported schema downgrades without mutating stored data', async () => {
  const newerDriver = createInMemoryLocalDbDriver({
    initialVersion: 3,
    seedStores: {
      designs: [
        {
          id: 'future-design-1',
          name: 'Future v3 Design',
          revision: 1,
          schemaVersion: '1.0',
          configuration: makeConfig(),
          thumbnailAssetId: null,
          createdAt: '2026-12-31T00:00:00.000Z',
          updatedAt: '2026-12-31T00:00:00.000Z',
          importStatus: 'local_only',
        },
      ],
    },
  });

  const storage = createLocalDesignStorage(newerDriver);
  await assert.rejects(
    () => storage.initialize(),
    (err: unknown) =>
      err instanceof LocalStorageError && err.code === 'UNSUPPORTED_SCHEMA_DOWNGRADE',
  );

  // Stored version and record remain intact after rejected downgrade
  assert.equal(newerDriver.getVersion(), 3);
  const existing = await storage.getDesign('future-design-1');
  assert.equal(existing?.name, 'Future v3 Design');
});

test('quota exhaustion fails with QUOTA_EXCEEDED and rolls back preserving committed state', async () => {
  const driver = createInMemoryLocalDbDriver({ quotaBytes: 2_000 });
  const storage = createLocalDesignStorage(driver);
  await storage.initialize();

  const saved = await storage.saveDesign({
    name: 'Committed Small Draft',
    configuration: makeConfig('#B96C52'),
  });
  assert.equal(saved.revision, 1);

  // Oversized blob relative to remaining quota must fail with QUOTA_EXCEEDED
  await assert.rejects(
    () =>
      storage.saveAsset({
        source: 'upload',
        blob: makePngBlob(4_096),
      }),
    (err: unknown) => err instanceof LocalStorageError && err.code === 'QUOTA_EXCEEDED',
  );

  // Existing committed draft must be completely intact
  const stillCommitted = await storage.getDesign(saved.id);
  assert.ok(stillCommitted);
  assert.equal(stillCommitted.name, 'Committed Small Draft');
  assert.equal(stillCommitted.revision, 1);
});

test('binary asset lifecycle enforces MIME/size validation, reference protection and expiry cleanup', async () => {
  const storage = createLocalDesignStorage(createInMemoryLocalDbDriver());
  await storage.initialize();

  // Invalid MIME rejected
  await assert.rejects(
    () =>
      storage.saveAsset({
        source: 'upload',
        blob: new Blob(['<svg/>'], { type: 'image/svg+xml' }),
      }),
    (err: unknown) => err instanceof LocalStorageError && err.code === 'VALIDATION_ERROR',
  );

  // Oversize upload > 5 MiB rejected
  await assert.rejects(
    () =>
      storage.saveAsset({
        source: 'upload',
        blob: makePngBlob(5 * 1024 * 1024 + 1),
      }),
    (err: unknown) => err instanceof LocalStorageError && err.code === 'PAYLOAD_TOO_LARGE',
  );

  const printAsset = await storage.saveAsset({
    id: 'local-print-1',
    source: 'upload',
    blob: makePngBlob(128),
  });
  const expiredPending = await storage.saveAsset({
    id: 'local-gen-expired',
    source: 'generated_print',
    blob: makePngBlob(128),
    lifecycleStatus: 'pending_proposal',
    expiresAt: '2026-12-30T00:00:00.000Z',
  });
  const activatedPending = await storage.saveAsset({
    id: 'local-gen-confirmed',
    source: 'generated_pattern',
    blob: makePngBlob(128),
    lifecycleStatus: 'pending_proposal',
    expiresAt: '2026-12-30T00:00:00.000Z',
  });

  await storage.activatePendingAsset(activatedPending.id);

  const design = await storage.saveDesign({
    name: 'Shirt With Local Print',
    configuration: makeConfig('#B96C52', printAsset.id),
  });

  // Deleting referenced asset fails with ASSET_IN_USE
  await assert.rejects(
    () => storage.deleteAsset(printAsset.id),
    (err: unknown) => err instanceof LocalStorageError && err.code === 'ASSET_IN_USE',
  );
  assert.ok(await storage.getAsset(printAsset.id));

  // Reconciling removes only expired unreferenced pending/orphaned assets
  const removed = await storage.reconcileExpiredOrOrphanAssets('2026-12-31T00:00:00.000Z');
  assert.deepEqual(removed, [expiredPending.id]);
  assert.equal(await storage.getAsset(expiredPending.id), undefined);
  assert.ok(await storage.getAsset(activatedPending.id));
  assert.ok(await storage.getAsset(printAsset.id));

  // Explicit idempotent import plan bundles design + referenced blobs without auto-ownership
  const plan1 = await storage.prepareDraftImportPlan(design.id);
  const plan2 = await storage.prepareDraftImportPlan(design.id);
  assert.equal(plan1.importToken, plan2.importToken);
  assert.equal(plan1.assets.length, 1);
  assert.equal(plan1.assets[0]!.localAssetId, printAsset.id);

  const imported = await storage.markDesignImported(
    design.id,
    'remote-design-99',
    plan1.importToken,
  );
  assert.equal(imported.importStatus, 'imported');
  assert.equal(imported.remoteDesignId, 'remote-design-99');
});

test('local design CRUD handles rename, optimistic concurrency conflict and duplicate', async () => {
  const storage = createLocalDesignStorage(createInMemoryLocalDbDriver());
  await storage.initialize();

  const created = await storage.saveDesign({
    name: 'Original Draft',
    configuration: makeConfig('#153D32'),
  });
  const renamed = await storage.renameDesign(created.id, 'Renamed Draft', 1);
  assert.equal(renamed.revision, 2);

  await assert.rejects(
    () => storage.renameDesign(created.id, 'Stale Rename', 1),
    (err: unknown) => err instanceof LocalStorageError && err.code === 'REVISION_CONFLICT',
  );

  const duplicated = await storage.duplicateDesign(created.id);
  assert.notEqual(duplicated.id, created.id);
  assert.equal(duplicated.revision, 1);
  assert.equal(duplicated.importStatus, 'local_only');
});

test('labeled mock auth preserves anonymous drafts on logout and is blocked in production mode', async () => {
  const devMockConfig = resolveApiModeConfig({
    VITE_API_MODE: 'mock',
    PROD: false,
  });
  const prodRealConfig = resolveApiModeConfig({
    VITE_API_MODE: 'real',
    VITE_API_BASE_URL: 'https://api.wearcraft.example/api/v1',
    PROD: true,
  });

  const storage = createLocalDesignStorage(createInMemoryLocalDbDriver());
  await storage.initialize();

  const anonymousDraft = await storage.saveDesign({
    name: 'Anonymous Local Draft',
    configuration: makeConfig('#B96C52'),
  });

  const runtime = createMockRuntime();
  const client = createApiClient({ fetchImpl: createMockFetch(runtime) });

  // Production config strictly blocks mock auth controller and AI simulation profiles
  assert.throws(
    () => createLabeledMockAuthController(client, storage, prodRealConfig),
    (err: unknown) =>
      err instanceof ApiModeConfigurationError && err.code === 'MOCK_FEATURE_FORBIDDEN',
  );
  assert.throws(
    () => applyAiSimulationProfile(runtime, 'ai_parse_failure', prodRealConfig),
    (err: unknown) =>
      err instanceof ApiModeConfigurationError && err.code === 'MOCK_FEATURE_FORBIDDEN',
  );

  const mockAuth = createLabeledMockAuthController(client, storage, devMockConfig);
  const { user, marker } = await mockAuth.login({
    email: 'creator@example.com',
    password: 'securePassword123',
  });
  assert.equal(user.id, 'user-001');
  assert.equal(marker.isSimulated, true);
  assert.equal(marker.label, 'SIMULATED_MOCK_SESSION_DEV_ONLY');

  // Production read of mock session always returns null
  assert.equal(await storage.getMockSession(prodRealConfig), null);
  assert.equal((await storage.getMockSession(devMockConfig))?.userId, 'user-001');

  // Logout clears mock session marker WITHOUT deleting anonymous local drafts
  await mockAuth.logout();
  assert.equal(await mockAuth.getStoredMarker(), null);
  const draftAfterLogout = await storage.getDesign(anonymousDraft.id);
  assert.ok(draftAfterLogout);
  assert.equal(draftAfterLogout.name, 'Anonymous Local Draft');
});

test('AI simulation profiles control parse errors, image generation failures, latency and offline errors', async () => {
  const devMockConfig = resolveApiModeConfig({
    VITE_API_MODE: 'mock',
    PROD: false,
  });
  const runtime = createMockRuntime();
  const client = createApiClient({ fetchImpl: createMockFetch(runtime) });

  const loginRes = await client.auth.login({
    email: 'creator@example.com',
    password: 'securePassword123',
  });
  assert.equal(loginRes.ok, true);

  applyAiSimulationProfile(runtime, 'ai_parse_failure', devMockConfig);
  const parseFail = await client.ai.sendMessage('session-001', {
    message: 'Make it neon invisible',
    baseRevision: 2,
  });
  assert.equal(parseFail.ok, false);
  assert.equal(parseFail.status, 422);
  assert.equal(parseFail.error.code, 'AI_INTERPRETATION_FAILED');

  applyAiSimulationProfile(runtime, 'image_generation_failed', devMockConfig);
  const genFail = await client.images.generatePrint({ prompt: 'mountain' });
  assert.equal(genFail.ok, false);
  assert.equal(genFail.status, 503);
  assert.equal(genFail.error.code, 'IMAGE_GENERATION_FAILED');

  applyAiSimulationProfile(runtime, 'offline_network', devMockConfig);
  const offline = await client.images.generatePattern({ prompt: 'stripes' });
  assert.equal(offline.ok, false);
  assert.equal(offline.status, 0);

  applyAiSimulationProfile(runtime, 'slow_ai', devMockConfig, 25);
  const started = Date.now();
  const slowOk = await client.images.generatePrint({ prompt: 'mountain' });
  assert.equal(slowOk.ok, true);
  assert.ok(Date.now() - started >= 20);
});

test('browser IndexedDB driver reports STORAGE_UNAVAILABLE cleanly when indexedDB is absent', async () => {
  const unavailableDriver = createBrowserIndexedDbDriver(undefined);
  const storage = createLocalDesignStorage(unavailableDriver);
  await assert.rejects(
    () => storage.initialize(),
    (err: unknown) =>
      err instanceof LocalStorageError && err.code === 'STORAGE_UNAVAILABLE',
  );
});
