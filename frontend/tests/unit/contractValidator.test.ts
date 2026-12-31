import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  createMockRouteDescriptors,
  validateAiMessageInput,
  validateAiSessionInput,
  validateAiSessionResponse,
  validateAsset,
  validateAssetUpload,
  validateCredentials,
  validateDesign,
  validateDesignAction,
  validateDesignConfiguration,
  validateDesignInput,
  validateErrorEnvelope,
  validateGarment,
  validateGeneratePatternInput,
  validateGeneratePrintInput,
  validateHealthResponse,
  validateMaterial,
  validateProposal,
  validateUser,
} from '../../src/mocks/handlers/index.ts';
import { errorFixtures } from '../../src/mocks/fixtures/index.ts';
import {
  API_BASE_PATH,
  DESIGN_ACTION_TYPES,
  UI_ONLY_ACTION_TYPES,
} from '../../src/types/api.ts';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '../../..');
const contractsDir = resolve(repoRoot, 'contracts');

function readJson<T>(relativePath: string): T {
  const fullPath = resolve(contractsDir, relativePath);
  return JSON.parse(readFileSync(fullPath, 'utf8')) as T;
}

const validExamples = readJson<{
  health: unknown;
  credentials: unknown;
  user: unknown;
  garments: unknown[];
  materials: unknown[];
  designConfiguration: unknown;
  designInput: unknown;
  design: unknown;
  asset: unknown;
  aiSessionInput: unknown;
  aiSessionResponse: unknown;
  aiMessageInput: unknown;
  proposal: unknown;
  generatePrintInput: unknown;
  generatedPrintAsset: unknown;
  generatePatternInput: unknown;
  generatedPatternAsset: unknown;
  designActions: unknown[];
}>('examples/valid-payloads.json');

const invalidExamples = readJson<{
  invalidActions: Array<{ case: string; expectedCode: string; payload: unknown }>;
  invalidCredentials: Array<{ case: string; expectedCode: string; payload: unknown }>;
  invalidDesignInputs: Array<{ case: string; expectedCode: string; payload: unknown }>;
  invalidAssetUploads: Array<{
    case: string;
    expectedStatus: number;
    expectedCode: string;
    payload: { mime: unknown; sizeBytes: unknown };
  }>;
}>('examples/invalid-payloads.json');

const errorExamples = readJson<Record<string, { status: number; body: unknown }>>(
  'examples/error-responses.json',
);

const supportedMaterials = ['material-cotton', 'material-ribbed-knit', 'material-pique'];
const knownAssets = new Set(['asset-print-001', 'asset-pattern-001']);
const knownPrints = new Set(['print-001']);

test('all JSON Schema 2020-12 files in contracts/schemas parse and declare draft 2020-12', () => {
  const schemaDir = resolve(contractsDir, 'schemas');
  const schemaFiles = readdirSync(schemaDir).filter((name) => name.endsWith('.schema.json'));
  assert.ok(schemaFiles.length >= 6, 'Expected at least 6 standalone JSON Schema files');

  for (const file of schemaFiles) {
    const schema = JSON.parse(readFileSync(resolve(schemaDir, file), 'utf8')) as {
      $schema?: string;
      $id?: string;
    };
    assert.equal(
      schema.$schema,
      'https://json-schema.org/draft/2020-12/schema',
      `${file} must target JSON Schema 2020-12`,
    );
    assert.ok(typeof schema.$id === 'string' && schema.$id.length > 0, `${file} must declare $id`);
  }
});

test('all valid canonical contract examples pass runtime validators', () => {
  assert.equal(validateHealthResponse(validExamples.health).ok, true);
  assert.equal(validateCredentials(validExamples.credentials).ok, true);
  assert.equal(validateUser(validExamples.user).ok, true);

  for (const garment of validExamples.garments) {
    assert.equal(validateGarment(garment).ok, true);
  }
  for (const material of validExamples.materials) {
    assert.equal(validateMaterial(material).ok, true);
  }

  assert.equal(
    validateDesignConfiguration(validExamples.designConfiguration, {
      supportedMaterialIds: supportedMaterials,
    }).ok,
    true,
  );
  assert.equal(
    validateDesignInput(validExamples.designInput, {
      supportedMaterialIds: supportedMaterials,
    }).ok,
    true,
  );
  assert.equal(
    validateDesign(validExamples.design, {
      supportedMaterialIds: supportedMaterials,
    }).ok,
    true,
  );
  assert.equal(validateAsset(validExamples.asset).ok, true);
  assert.equal(validateAiSessionInput(validExamples.aiSessionInput).ok, true);
  assert.equal(validateAiSessionResponse(validExamples.aiSessionResponse).ok, true);
  assert.equal(validateAiMessageInput(validExamples.aiMessageInput).ok, true);
  assert.equal(
    validateProposal(validExamples.proposal, {
      supportedMaterialIds: supportedMaterials,
      existingAssetIds: knownAssets,
      forbidUiOnlyActions: true,
    }).ok,
    true,
  );
  assert.equal(validateGeneratePrintInput(validExamples.generatePrintInput).ok, true);
  assert.equal(validateAsset(validExamples.generatedPrintAsset).ok, true);
  assert.equal(validateGeneratePatternInput(validExamples.generatePatternInput).ok, true);
  assert.equal(validateAsset(validExamples.generatedPatternAsset).ok, true);
});

test('all 25 discriminated DesignAction variants are covered and validated', () => {
  const seenTypes = new Set<string>();
  for (const action of validExamples.designActions) {
    const result = validateDesignAction(action, {
      supportedMaterialIds: supportedMaterials,
      existingAssetIds: knownAssets,
      existingPrintIds: knownPrints,
    });
    assert.equal(
      result.ok,
      true,
      `Expected valid action to pass: ${JSON.stringify(action)} -> ${!result.ok ? result.error.message : ''}`,
    );
    seenTypes.add(result.value.type);
  }

  assert.equal(seenTypes.size, DESIGN_ACTION_TYPES.length);
  for (const expectedType of DESIGN_ACTION_TYPES) {
    assert.ok(seenTypes.has(expectedType), `Missing canonical example for action: ${expectedType}`);
  }
});

test('UI-only actions are rejected when forbidUiOnlyActions is enabled for AI proposals', () => {
  const uiActions = validExamples.designActions.filter((action) =>
    (UI_ONLY_ACTION_TYPES as readonly string[]).includes((action as { type: string }).type),
  );
  assert.equal(uiActions.length, UI_ONLY_ACTION_TYPES.length);

  for (const action of uiActions) {
    const res = validateDesignAction(action, { forbidUiOnlyActions: true });
    assert.equal(res.ok, false);
    assert.equal(res.error.code, 'UNSUPPORTED_OPERATION');
  }
});

test('all invalid canonical contract examples are rejected with expected error codes', () => {
  for (const sample of invalidExamples.invalidActions) {
    const res = validateDesignAction(sample.payload, {
      supportedMaterialIds: supportedMaterials,
      existingAssetIds: knownAssets,
      existingPrintIds: knownPrints,
    });
    assert.equal(res.ok, false, `Expected invalid action to fail: ${sample.case}`);
    assert.equal(
      res.error.code,
      sample.expectedCode,
      `Unexpected error code for "${sample.case}": got ${res.error.code}`,
    );
  }

  for (const sample of invalidExamples.invalidCredentials) {
    const res = validateCredentials(sample.payload);
    assert.equal(res.ok, false, `Expected invalid credentials to fail: ${sample.case}`);
    assert.equal(res.error.code, sample.expectedCode);
  }

  for (const sample of invalidExamples.invalidDesignInputs) {
    const res = validateDesignInput(sample.payload, {
      supportedMaterialIds: supportedMaterials,
    });
    assert.equal(res.ok, false, `Expected invalid design input to fail: ${sample.case}`);
    assert.equal(res.error.code, sample.expectedCode);
  }

  for (const sample of invalidExamples.invalidAssetUploads) {
    const res = validateAssetUpload(sample.payload);
    assert.equal(res.ok, false, `Expected invalid upload to fail: ${sample.case}`);
    assert.equal(res.status, sample.expectedStatus);
    assert.equal(res.error.code, sample.expectedCode);
  }
});

test('error examples and mock error fixtures match Error envelope and reject stack traces', () => {
  for (const [name, sample] of Object.entries(errorExamples)) {
    const res = validateErrorEnvelope(sample.body);
    assert.equal(res.ok, true, `Contract error example "${name}" failed envelope validation`);
  }

  for (const [name, fixture] of Object.entries(errorFixtures)) {
    const res = validateErrorEnvelope(fixture.body);
    assert.equal(res.ok, true, `Mock error fixture "${name}" failed envelope validation`);
  }

  const leakedStack = validateErrorEnvelope({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Boom',
      details: { stack: 'Error: Boom at line 1' },
    },
  });
  assert.equal(leakedStack.ok, false);
});

test('every OpenAPI path and HTTP operation has a registered mock route descriptor', () => {
  const openapiText = readFileSync(resolve(contractsDir, 'openapi.yaml'), 'utf8');
  const lines = openapiText.split(/\r?\n/);

  const openapiOperations = new Set<string>();
  let inPaths = false;
  let currentPath = '';

  for (const line of lines) {
    if (line === 'paths:') {
      inPaths = true;
      continue;
    }
    if (!inPaths) continue;
    if (/^[a-zA-Z#]/.test(line) && !line.startsWith('#')) {
      break;
    }
    const pathMatch = line.match(/^  (\/[^\s:]+):$/);
    if (pathMatch) {
      currentPath = pathMatch[1]!.replace(/\{([^}]+)\}/g, ':$1');
      continue;
    }
    const methodMatch = line.match(/^    (get|post|put|delete):$/);
    if (methodMatch && currentPath) {
      openapiOperations.add(`${methodMatch[1]!.toUpperCase()} ${API_BASE_PATH}${currentPath}`);
    }
  }

  const descriptors = createMockRouteDescriptors();
  const mockOperations = new Set(descriptors.map((d) => `${d.method} ${d.path}`));

  assert.equal(
    mockOperations.size,
    openapiOperations.size,
    `Route count mismatch: mock=${mockOperations.size}, openapi=${openapiOperations.size}`,
  );
  for (const op of openapiOperations) {
    assert.ok(mockOperations.has(op), `Missing mock route handler for OpenAPI operation: ${op}`);
  }
});
