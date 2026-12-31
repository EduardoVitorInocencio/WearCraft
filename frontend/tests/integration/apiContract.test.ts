import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createMockFetch,
  createMockRuntime,
  createMswHandlers,
  validateAsset,
  validateDesign,
  validateErrorEnvelope,
  validateGarment,
  validateHealthResponse,
  validateMaterial,
  validateProposal,
  validateUser,
  type MswHttpLike,
  type MswResolver,
  type MswResponseFactory,
} from '../../src/mocks/handlers/index.ts';
import {
  ApiClientError,
  createApiClient,
  unwrapApiResult,
} from '../../src/services/index.ts';
import { MOCK_HEADERS, SESSION_COOKIE_NAME } from '../../src/types/api.ts';

function setupClient() {
  const runtime = createMockRuntime();
  const client = createApiClient({
    fetchImpl: createMockFetch(runtime),
  });
  return { runtime, client };
}

async function loginAsUser1(client: ReturnType<typeof createApiClient>) {
  const res = await client.auth.login({
    email: 'creator@example.com',
    password: 'securePassword123',
  });
  assert.equal(res.ok, true);
  return res.data;
}

test('public health and catalog endpoints succeed without authentication and conform to schemas', async () => {
  const { client } = setupClient();

  const health = await client.health.get();
  assert.equal(health.ok, true);
  assert.equal(health.status, 200);
  assert.equal(validateHealthResponse(health.data).ok, true);

  const garments = await client.catalog.listGarments();
  assert.equal(garments.ok, true);
  assert.equal(garments.data.length, 1);
  assert.equal(garments.data[0]!.type, 'tshirt');
  assert.equal(validateGarment(garments.data[0]).ok, true);

  const materials = await client.catalog.listMaterials();
  assert.equal(materials.ok, true);
  assert.equal(materials.data.length, 3);
  for (const material of materials.data) {
    assert.equal(validateMaterial(material).ok, true);
  }
});

test('authentication lifecycle: register, conflict, login, me, logout and unauthenticated guard', async () => {
  const { client } = setupClient();

  const unauthMe = await client.auth.getCurrentUser();
  assert.equal(unauthMe.ok, false);
  assert.equal(unauthMe.status, 401);
  assert.equal(unauthMe.error.code, 'UNAUTHORIZED');

  const registered = await client.auth.register({
    email: 'newcreator@example.com',
    password: 'strongPassword123',
  });
  assert.equal(registered.ok, true);
  assert.equal(registered.status, 201);
  assert.equal(validateUser(registered.data).ok, true);

  const duplicate = await client.auth.register({
    email: 'newcreator@example.com',
    password: 'strongPassword123',
  });
  assert.equal(duplicate.ok, false);
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.error.code, 'CONFLICT');

  const badLogin = await client.auth.login({
    email: 'creator@example.com',
    password: 'wrongPassword123',
  });
  assert.equal(badLogin.ok, false);
  assert.equal(badLogin.status, 401);

  const loggedIn = await loginAsUser1(client);
  assert.equal(loggedIn.id, 'user-001');

  const me = await client.auth.getCurrentUser();
  assert.equal(me.ok, true);
  assert.equal(me.data.email, 'creator@example.com');

  const loggedOut = await client.auth.logout();
  assert.equal(loggedOut.ok, true);
  assert.equal(loggedOut.status, 204);

  const afterLogout = await client.auth.getCurrentUser();
  assert.equal(afterLogout.ok, false);
  assert.equal(afterLogout.status, 401);
});

test('designs CRUD, query validation, optimistic concurrency (409) and state preservation on failure', async () => {
  const { client } = setupClient();
  await loginAsUser1(client);

  const invalidLimit = await client.designs.list({ limit: 500 });
  assert.equal(invalidLimit.ok, false);
  assert.equal(invalidLimit.status, 400);
  assert.equal(invalidLimit.error.code, 'BAD_REQUEST');

  const list = await client.designs.list({ limit: 1 });
  assert.equal(list.ok, true);
  assert.equal(list.data.length, 1);
  assert.equal(validateDesign(list.data[0]).ok, true);

  const created = await client.designs.create({
    name: 'Studio Indigo Tee',
    configuration: {
      schemaVersion: '1.0',
      garmentId: 'garment-tshirt-001',
      regions: {
        body: { color: '#1E3A8A', materialId: 'material-cotton' },
        collar: { color: '#FFFFFF', materialId: 'material-ribbed-knit' },
        sleeves: { color: '#1E3A8A', materialId: 'material-cotton' },
      },
      pattern: null,
      prints: [],
    },
  });
  assert.equal(created.ok, true);
  assert.equal(created.status, 201);
  assert.equal(created.data.revision, 1);

  const updated = await client.designs.update(created.data.id, {
    name: 'Studio Indigo Tee v2',
    expectedRevision: 1,
    configuration: {
      ...created.data.configuration,
      regions: {
        ...created.data.configuration.regions,
        collar: { color: '#153D32', materialId: 'material-ribbed-knit' },
      },
    },
  });
  assert.equal(updated.ok, true);
  assert.equal(updated.data.revision, 2);

  // Stale expectedRevision returns 409 and preserves committed state
  const staleUpdate = await client.designs.update(created.data.id, {
    name: 'Stale Overwrite Attempt',
    expectedRevision: 1,
    configuration: created.data.configuration,
  });
  assert.equal(staleUpdate.ok, false);
  assert.equal(staleUpdate.status, 409);
  assert.equal(staleUpdate.error.code, 'REVISION_CONFLICT');

  const fetched = await client.designs.get(created.data.id);
  assert.equal(fetched.ok, true);
  assert.equal(fetched.data.name, 'Studio Indigo Tee v2');
  assert.equal(fetched.data.revision, 2);

  const deleted = await client.designs.delete(created.data.id);
  assert.equal(deleted.ok, true);
  assert.equal(deleted.status, 204);

  const missingAfterDelete = await client.designs.get(created.data.id);
  assert.equal(missingAfterDelete.ok, false);
  assert.equal(missingAfterDelete.status, 404);
});

test('two-user ownership isolation returns non-disclosing 404 and protects foreign state', async () => {
  const { client } = setupClient();
  await loginAsUser1(client);

  const foreignDesign = await client.designs.get('design-foreign-001');
  const missingDesign = await client.designs.get('design-does-not-exist');
  assert.equal(foreignDesign.ok, false);
  assert.equal(missingDesign.ok, false);
  assert.equal(foreignDesign.status, 404);
  assert.equal(missingDesign.status, 404);
  assert.equal(foreignDesign.error.code, 'NOT_FOUND');
  assert.equal(foreignDesign.error.message, missingDesign.error.message);

  const foreignDelete = await client.designs.delete('design-foreign-001');
  assert.equal(foreignDelete.ok, false);
  assert.equal(foreignDelete.status, 404);

  const foreignAsset = await client.assets.get('asset-foreign-001');
  assert.equal(foreignAsset.ok, false);
  assert.equal(foreignAsset.status, 404);

  const foreignProposalConfirm = await client.ai.confirmProposal('proposal-foreign-001');
  assert.equal(foreignProposalConfirm.ok, false);
  assert.equal(foreignProposalConfirm.status, 404);

  // Confirm user-002's design is still completely intact when accessed with user-002 cookie
  const user2Design = await client.designs.get('design-foreign-001', {
    headers: { cookie: `${SESSION_COOKIE_NAME}=mock-session-user-002` },
  });
  assert.equal(user2Design.ok, true);
  assert.equal(user2Design.data.id, 'design-foreign-001');
  assert.equal(user2Design.data.revision, 1);
});

test('asset upload, MIME/size guards (422/413), binary retrieval and referenced delete conflict (409)', async () => {
  const { client } = setupClient();
  await loginAsUser1(client);

  const validPng = new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], {
    type: 'image/png',
  });
  const uploaded = await client.assets.upload(validPng);
  assert.equal(uploaded.ok, true);
  assert.equal(uploaded.status, 201);
  assert.equal(validateAsset(uploaded.data).ok, true);

  const downloaded = await client.assets.get(uploaded.data.id);
  assert.equal(downloaded.ok, true);
  assert.equal(downloaded.data.mime, 'image/png');
  assert.equal(downloaded.data.bytes.length, 8);

  const invalidSvg = new Blob(['<svg></svg>'], { type: 'image/svg+xml' });
  const badMime = await client.assets.upload(invalidSvg);
  assert.equal(badMime.ok, false);
  assert.equal(badMime.status, 422);
  assert.equal(badMime.error.code, 'VALIDATION_ERROR');

  const oversized = new Blob([new Uint8Array(5 * 1024 * 1024 + 1)], {
    type: 'image/png',
  });
  const tooLarge = await client.assets.upload(oversized);
  assert.equal(tooLarge.ok, false);
  assert.equal(tooLarge.status, 413);
  assert.equal(tooLarge.error.code, 'PAYLOAD_TOO_LARGE');

  // asset-print-001 is referenced by design-001 -> must fail with 409 and remain intact
  const deleteReferenced = await client.assets.delete('asset-print-001');
  assert.equal(deleteReferenced.ok, false);
  assert.equal(deleteReferenced.status, 409);
  assert.equal(deleteReferenced.error.code, 'CONFLICT');

  const stillThere = await client.assets.get('asset-print-001');
  assert.equal(stillThere.ok, true);

  // Unreferenced asset can be deleted cleanly
  const deleteUnreferenced = await client.assets.delete('asset-unused-001');
  assert.equal(deleteUnreferenced.ok, true);
  assert.equal(deleteUnreferenced.status, 204);
});

test('AI session, proposal validation, reject, stale detection and confirmed application', async () => {
  const { client } = setupClient();
  await loginAsUser1(client);

  const sessionRes = await client.ai.createSession({ designId: 'design-001' });
  assert.equal(sessionRes.ok, true);
  assert.equal(sessionRes.status, 201);

  // Stale baseRevision in message returns 409
  const staleMsg = await client.ai.sendMessage(sessionRes.data.id, {
    message: 'Make it terracotta with a green collar',
    baseRevision: 1,
  });
  assert.equal(staleMsg.ok, false);
  assert.equal(staleMsg.status, 409);
  assert.equal(staleMsg.error.code, 'REVISION_CONFLICT');

  // Valid message at current revision (2) returns pending proposal
  const proposalRes = await client.ai.sendMessage(sessionRes.data.id, {
    message: 'Add a ribbed collar and green collar',
    baseRevision: 2,
  });
  assert.equal(proposalRes.ok, true);
  assert.equal(proposalRes.data.status, 'pending');
  assert.equal(proposalRes.data.requiresConfirmation, true);
  assert.equal(validateProposal(proposalRes.data).ok, true);

  // Rejecting leaves design unchanged and rejects double-reject with 409
  const rejectRes = await client.ai.rejectProposal(proposalRes.data.id);
  assert.equal(rejectRes.ok, true);
  assert.equal(rejectRes.status, 204);

  const doubleReject = await client.ai.rejectProposal(proposalRes.data.id);
  assert.equal(doubleReject.ok, false);
  assert.equal(doubleReject.status, 409);

  const designAfterReject = await client.designs.get('design-001');
  assert.equal(designAfterReject.ok, true);
  assert.equal(designAfterReject.data.revision, 2);

  // Create two pending proposals at revision 2; confirm first -> rev 3; second becomes stale (409)
  const p1 = unwrapApiResult(
    await client.ai.sendMessage(sessionRes.data.id, {
      message: 'Use ribbed collar',
      baseRevision: 2,
    }),
  );
  const p2 = unwrapApiResult(
    await client.ai.sendMessage(sessionRes.data.id, {
      message: 'Use pique fabric',
      baseRevision: 2,
    }),
  );

  const confirmed = await client.ai.confirmProposal(p1.id);
  assert.equal(confirmed.ok, true);
  assert.equal(confirmed.data.revision, 3);
  assert.equal(confirmed.data.configuration.regions.collar?.materialId, 'material-ribbed-knit');

  const staleConfirm = await client.ai.confirmProposal(p2.id);
  assert.equal(staleConfirm.ok, false);
  assert.equal(staleConfirm.status, 409);
  assert.equal(staleConfirm.error.code, 'REVISION_CONFLICT');

  // Committed design must still be at revision 3, unaffected by rejected stale proposal
  const afterStale = unwrapApiResult(await client.designs.get('design-001'));
  assert.equal(afterStale.revision, 3);
  assert.equal(afterStale.configuration.regions.body?.materialId, 'material-cotton');
});

test('image generation endpoints validate prompt, require auth and create owned assets', async () => {
  const { client } = setupClient();

  const unauthPrint = await client.images.generatePrint({ prompt: 'mountain' });
  assert.equal(unauthPrint.ok, false);
  assert.equal(unauthPrint.status, 401);

  await loginAsUser1(client);

  const emptyPrompt = await client.images.generatePrint({ prompt: '   ' });
  assert.equal(emptyPrompt.ok, false);
  assert.equal(emptyPrompt.status, 422);

  const printAsset = await client.images.generatePrint({ prompt: 'minimalist mountain print' });
  assert.equal(printAsset.ok, true);
  assert.equal(printAsset.status, 201);
  assert.equal(validateAsset(printAsset.data).ok, true);

  const patternAsset = await client.images.generatePattern({
    prompt: 'seamless cotton fabric texture',
    seamless: true,
  });
  assert.equal(patternAsset.ok, true);
  assert.equal(patternAsset.status, 201);
  assert.equal(validateAsset(patternAsset.data).ok, true);
});

test('scenario headers and programmatic overrides simulate failures and latency without mutating state', async () => {
  const { runtime, client } = setupClient();
  await loginAsUser1(client);

  const scenarios: Array<{ header: string; expectedStatus: number; expectedCode: string }> = [
    { header: 'bad_request', expectedStatus: 400, expectedCode: 'BAD_REQUEST' },
    { header: 'unauthorized', expectedStatus: 401, expectedCode: 'UNAUTHORIZED' },
    { header: 'forbidden', expectedStatus: 403, expectedCode: 'FORBIDDEN' },
    { header: 'not_found', expectedStatus: 404, expectedCode: 'NOT_FOUND' },
    { header: 'revision_conflict', expectedStatus: 409, expectedCode: 'REVISION_CONFLICT' },
    { header: 'payload_too_large', expectedStatus: 413, expectedCode: 'PAYLOAD_TOO_LARGE' },
    { header: 'validation_error', expectedStatus: 422, expectedCode: 'VALIDATION_ERROR' },
    { header: 'ai_parse_failure', expectedStatus: 422, expectedCode: 'AI_INTERPRETATION_FAILED' },
    { header: 'rate_limited', expectedStatus: 429, expectedCode: 'RATE_LIMITED' },
    { header: 'server_error', expectedStatus: 500, expectedCode: 'INTERNAL_ERROR' },
    {
      header: 'image_generation_failed',
      expectedStatus: 503,
      expectedCode: 'IMAGE_GENERATION_FAILED',
    },
  ];

  for (const s of scenarios) {
    const res = await client.designs.delete('design-001', {
      headers: { [MOCK_HEADERS.scenario]: s.header },
    });
    assert.equal(res.ok, false, `Expected scenario ${s.header} to fail`);
    assert.equal(res.status, s.expectedStatus);
    assert.equal(res.error.code, s.expectedCode);
    assert.equal(validateErrorEnvelope({ error: res.error }).ok, true);
    assert.throws(() => unwrapApiResult(res), ApiClientError);
  }

  // Network error simulation
  const netErr = await client.designs.delete('design-001', {
    headers: { [MOCK_HEADERS.scenario]: 'network_error' },
  });
  assert.equal(netErr.ok, false);
  assert.equal(netErr.status, 0);

  // Latency header simulation
  const start = Date.now();
  const delayed = await client.health.get({
    headers: { [MOCK_HEADERS.delayMs]: '25' },
  });
  const elapsed = Date.now() - start;
  assert.equal(delayed.ok, true);
  assert.ok(elapsed >= 20, `Expected simulated latency >= 20ms, got ${elapsed}ms`);

  // Programmatic route-specific override
  runtime.scenarios.setScenario('rate_limited', '/api/v1/garments');
  const throttled = await client.catalog.listGarments();
  assert.equal(throttled.ok, false);
  assert.equal(throttled.status, 429);
  runtime.scenarios.reset();

  // Verify design-001 was NEVER deleted by any error scenario
  const intact = await client.designs.get('design-001');
  assert.equal(intact.ok, true);
  assert.equal(intact.data.id, 'design-001');
});

test('createMswHandlers binds all 21 operations onto an MSW v2 compatible adapter', async () => {
  interface StubHandler {
    method: string;
    path: string;
    resolver: MswResolver<Response>;
  }

  const registered: StubHandler[] = [];
  const stubHttp: MswHttpLike<StubHandler, Response> = {
    get: (path, resolver) => {
      const h = { method: 'GET', path, resolver };
      registered.push(h);
      return h;
    },
    post: (path, resolver) => {
      const h = { method: 'POST', path, resolver };
      registered.push(h);
      return h;
    },
    put: (path, resolver) => {
      const h = { method: 'PUT', path, resolver };
      registered.push(h);
      return h;
    },
    delete: (path, resolver) => {
      const h = { method: 'DELETE', path, resolver };
      registered.push(h);
      return h;
    },
  };

  const stubResponseFactory: MswResponseFactory<Response> = {
    json: (body, init) =>
      new Response(JSON.stringify(body), {
        ...init,
        headers: { 'content-type': 'application/json', ...init?.headers },
      }),
    arrayBuffer: (body, init) => new Response(body, init),
    empty: (init) => new Response(null, init),
    networkError: () => Response.error(),
  };

  const runtime = createMockRuntime();
  const handlers = createMswHandlers(stubHttp, stubResponseFactory, runtime);
  assert.equal(handlers.length, 21);

  const healthHandler = handlers.find((h) => h.method === 'GET' && h.path === '/api/v1/health');
  assert.ok(healthHandler);

  const response = await healthHandler.resolver({
    request: new Request('http://localhost/api/v1/health'),
    params: {},
  });
  assert.equal(response.status, 200);
  const body = (await response.json()) as { status: string };
  assert.equal(body.status, 'ok');
});

test('design writes reject foreign asset references and unknown garments while preserving state', async () => {
  const { client } = setupClient();
  await loginAsUser1(client);

  const foreignAssetCreate = await client.designs.create({
    name: 'Foreign Asset Attempt',
    configuration: {
      schemaVersion: '1.0',
      garmentId: 'garment-tshirt-001',
      regions: {
        body: { color: '#B96C52', materialId: 'material-cotton' },
      },
      pattern: null,
      prints: [{ id: 'p-1', assetId: 'asset-foreign-001', position: 'front_center' }],
    },
  });
  assert.equal(foreignAssetCreate.ok, false);
  assert.equal(foreignAssetCreate.status, 422);
  assert.equal(foreignAssetCreate.error.code, 'INVALID_ASSET_ID');

  const invalidGarmentUpdate = await client.designs.update('design-001', {
    name: 'Invalid Garment Update',
    expectedRevision: 2,
    configuration: {
      schemaVersion: '1.0',
      garmentId: 'garment-hoodie-unsupported',
      regions: {
        body: { color: '#B96C52', materialId: 'material-cotton' },
      },
      pattern: null,
      prints: [],
    },
  });
  assert.equal(invalidGarmentUpdate.ok, false);
  assert.equal(invalidGarmentUpdate.status, 422);
  assert.equal(invalidGarmentUpdate.error.code, 'VALIDATION_ERROR');

  const intact = unwrapApiResult(await client.designs.get('design-001'));
  assert.equal(intact.revision, 2);
  assert.equal(intact.name, 'My Terracotta T-Shirt');
});

test('malformed JSON requests and non-JSON upstream error responses normalize safely', async () => {
  const runtime = createMockRuntime();
  const mockFetch = createMockFetch(runtime);

  const malformedRes = await mockFetch('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{invalid-json',
  });
  assert.equal(malformedRes.status, 400);
  const malformedBody = (await malformedRes.json()) as unknown;
  assert.equal(validateErrorEnvelope(malformedBody).ok, true);

  const htmlGatewayClient = createApiClient({
    fetchImpl: async () =>
      new Response('<html><body>502 Bad Gateway</body></html>', {
        status: 502,
        headers: { 'content-type': 'text/html', 'x-request-id': 'proxy-502' },
      }),
  });
  const gatewayResult = await htmlGatewayClient.health.get();
  assert.equal(gatewayResult.ok, false);
  assert.equal(gatewayResult.status, 502);
  assert.equal(gatewayResult.error.code, 'INTERNAL_ERROR');
  assert.equal(gatewayResult.error.requestId, 'proxy-502');
  assert.equal(validateErrorEnvelope({ error: gatewayResult.error }).ok, true);
});

