import assert from 'node:assert/strict';
import test from 'node:test';

import {
  ApiModeConfigurationError,
  assertMockModeAllowed,
  resolveApiModeConfig,
  safeResolveApiModeConfig,
} from '../../src/config/index.ts';

test('production builds strictly reject VITE_API_MODE=mock (fail closed)', () => {
  assert.throws(
    () =>
      resolveApiModeConfig({
        VITE_API_MODE: 'mock',
        VITE_API_BASE_URL: '/api/v1',
        PROD: true,
      }),
    (err: unknown) =>
      err instanceof ApiModeConfigurationError && err.code === 'MOCK_MODE_FORBIDDEN_IN_PRODUCTION',
  );

  assert.throws(
    () =>
      resolveApiModeConfig({
        VITE_API_MODE: 'mock',
        MODE: 'production',
      }),
    (err: unknown) =>
      err instanceof ApiModeConfigurationError && err.code === 'MOCK_MODE_FORBIDDEN_IN_PRODUCTION',
  );
});

test('missing or unknown VITE_API_MODE fails closed with no silent fallback to mock', () => {
  for (const raw of [undefined, '', 'staging', 'MOCK']) {
    const res = safeResolveApiModeConfig({
      VITE_API_MODE: raw,
      VITE_API_BASE_URL: '/api/v1',
      PROD: false,
    });
    assert.equal(res.ok, false);
    assert.equal(res.error.code, 'INVALID_API_MODE');
  }
});

test('real mode requires a valid VITE_API_BASE_URL and disables all mock capabilities', () => {
  const missingUrl = safeResolveApiModeConfig({
    VITE_API_MODE: 'real',
    PROD: true,
  });
  assert.equal(missingUrl.ok, false);
  assert.equal(missingUrl.error.code, 'MISSING_API_BASE_URL');

  for (const badUrl of [
    '//evil.example/api',
    'javascript:alert(1)',
    'not a url',
    'ftp://host/api',
  ]) {
    const badRes = safeResolveApiModeConfig({
      VITE_API_MODE: 'real',
      VITE_API_BASE_URL: badUrl,
      PROD: true,
    });
    assert.equal(badRes.ok, false, `Expected invalid URL to be rejected: ${badUrl}`);
    assert.equal(badRes.error.code, 'INVALID_API_BASE_URL');
  }

  const prodReal = resolveApiModeConfig({
    VITE_API_MODE: 'real',
    VITE_API_BASE_URL: 'https://api.wearcraft.example/api/v1/',
    PROD: true,
  });
  assert.equal(prodReal.mode, 'real');
  assert.equal(prodReal.apiBaseUrl, 'https://api.wearcraft.example/api/v1');
  assert.equal(prodReal.isProduction, true);
  assert.equal(prodReal.shouldStartMsw, false);
  assert.equal(prodReal.allowMockAuth, false);
  assert.equal(prodReal.allowMockScenarioHeaders, false);
  assert.equal(prodReal.authBoundaryLabel, 'REAL_BACKEND_SESSION');

  assert.throws(
    () => assertMockModeAllowed(prodReal),
    (err: unknown) =>
      err instanceof ApiModeConfigurationError && err.code === 'MOCK_FEATURE_FORBIDDEN',
  );
});

test('explicit development mock mode enables MSW and clearly labels simulated auth', () => {
  const devMock = resolveApiModeConfig({
    VITE_API_MODE: 'mock',
    MODE: 'development',
    PROD: false,
  });

  assert.equal(devMock.mode, 'mock');
  assert.equal(devMock.apiBaseUrl, '/api/v1');
  assert.equal(devMock.isProduction, false);
  assert.equal(devMock.shouldStartMsw, true);
  assert.equal(devMock.allowMockAuth, true);
  assert.equal(devMock.allowMockScenarioHeaders, true);
  assert.equal(devMock.authBoundaryLabel, 'SIMULATED_MOCK_SESSION_DEV_ONLY');
  assert.doesNotThrow(() => assertMockModeAllowed(devMock));
});
