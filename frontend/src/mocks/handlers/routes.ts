import { proposalFixtures } from '../fixtures/index.ts';
import {
  validateAiMessageInput,
  validateAiSessionInput,
  validateAssetUpload,
  validateCredentials,
  validateDesignInput,
  validateGeneratePatternInput,
  validateGeneratePrintInput,
  validateProposal,
} from './contractValidator.ts';
import {
  decodeBase64ToBytes,
  encodeBytesToBase64,
  parseSessionCookie,
  type MockStateStore,
} from './mockState.ts';
import {
  waitDelay,
  type MockScenarioController,
} from './scenarioControl.ts';
import {
  API_BASE_PATH,
  GARMENT_REGIONS,
  SESSION_COOKIE_NAME,
} from '../../types/api.ts';
import type {
  AllowedImageMime,
  ApiErrorEnvelope,
  Asset,
  Design,
  DesignAction,
  ErrorCode,
  Proposal,
} from '../../types/api.ts';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface MockUploadedFile {
  type: string;
  size: number;
  arrayBuffer(): Promise<ArrayBuffer>;
}

export interface MockHttpRequest {
  method: HttpMethod;
  path: string;
  params: Record<string, string>;
  query: Record<string, string>;
  headers: Record<string, string>;
  jsonBody?: unknown;
  rawBodyError?: boolean;
  uploadedFile?: MockUploadedFile | null;
}

export type MockHttpResponse =
  | {
      kind: 'json';
      status: number;
      body: unknown;
      headers?: Record<string, string>;
    }
  | {
      kind: 'empty';
      status: 204;
      headers?: Record<string, string>;
    }
  | {
      kind: 'binary';
      status: 200;
      mime: AllowedImageMime;
      bytes: Uint8Array;
      headers?: Record<string, string>;
    }
  | {
      kind: 'network_error';
      message: string;
    };

export interface MockRouteContext {
  state: MockStateStore;
  scenarios: MockScenarioController;
}

export interface MockRouteDescriptor {
  operationId: string;
  method: HttpMethod;
  path: `${typeof API_BASE_PATH}${string}`;
  requiresAuth: boolean;
  handle(req: MockHttpRequest, ctx: MockRouteContext): Promise<MockHttpResponse>;
}

function jsonResponse(
  status: number,
  body: unknown,
  headers?: Record<string, string>,
): MockHttpResponse {
  return {
    kind: 'json',
    status,
    body,
    headers: { 'content-type': 'application/json', ...headers },
  };
}

function errorResponse(
  status: number,
  code: ErrorCode,
  message: string,
  requestId: string,
  details?: Record<string, unknown>,
): MockHttpResponse {
  const envelope: ApiErrorEnvelope = {
    error: details
      ? { code, message, requestId, details }
      : { code, message, requestId },
  };
  return jsonResponse(status, envelope, { 'x-request-id': requestId });
}

function parseJsonRequired(
  req: MockHttpRequest,
  requestId: string,
): MockHttpResponse | null {
  if (req.rawBodyError) {
    return errorResponse(
      400,
      'BAD_REQUEST',
      'Request body could not be parsed as valid JSON.',
      requestId,
    );
  }
  return null;
}

function validateDesignAssetReferences(
  configuration: Design['configuration'],
  ownedAssetIds: Set<string>,
  requestId: string,
): MockHttpResponse | null {
  if (
    configuration.pattern &&
    typeof configuration.pattern.assetId === 'string' &&
    !ownedAssetIds.has(configuration.pattern.assetId)
  ) {
    return errorResponse(
      422,
      'INVALID_ASSET_ID',
      `Asset ${configuration.pattern.assetId} is not available for this user.`,
      requestId,
      { assetId: configuration.pattern.assetId },
    );
  }
  for (const print of configuration.prints) {
    if (typeof print.assetId === 'string' && !ownedAssetIds.has(print.assetId)) {
      return errorResponse(
        422,
        'INVALID_ASSET_ID',
        `Asset ${print.assetId} is not available for this user.`,
        requestId,
        { assetId: print.assetId },
      );
    }
  }
  return null;
}

function interpretMockPrompt(
  message: string,
  ownedAssetIds: Set<string>,
): DesignAction[] {
  const lower = message.toLowerCase();
  const actions: DesignAction[] = [];

  if (lower.includes('terracotta')) {
    actions.push({
      type: 'set_color',
      region: 'body',
      color: '#B96C52',
      requiresConfirmation: true,
    });
  }
  if (lower.includes('green') && lower.includes('collar')) {
    actions.push({
      type: 'set_color',
      region: 'collar',
      color: '#153D32',
      requiresConfirmation: true,
    });
  }
  if (lower.includes('ribbed')) {
    actions.push({
      type: 'set_material',
      region: 'collar',
      materialId: 'material-ribbed-knit',
      requiresConfirmation: true,
    });
  } else if (lower.includes('pique') || lower.includes('piqué')) {
    actions.push({
      type: 'set_material',
      region: 'body',
      materialId: 'material-pique',
      requiresConfirmation: true,
    });
  }
  if (lower.includes('print') && ownedAssetIds.has('asset-print-001')) {
    actions.push({
      type: 'add_print',
      assetId: 'asset-print-001',
      position: lower.includes('back') ? 'back_center' : 'front_center',
      requiresConfirmation: true,
    });
  }
  if (lower.includes('pattern') && ownedAssetIds.has('asset-pattern-001')) {
    actions.push({
      type: 'set_pattern',
      assetId: 'asset-pattern-001',
      repeat: { u: 2, v: 2 },
      scale: 1,
      rotation: 0,
      requiresConfirmation: true,
    });
  }

  if (actions.length === 0) {
    actions.push({
      type: 'set_color',
      region: 'body',
      color: '#B96C52',
      requiresConfirmation: true,
    });
  }

  return actions;
}

export function createMockRouteDescriptors(): MockRouteDescriptor[] {
  const routes: MockRouteDescriptor[] = [
    // 1. GET /api/v1/health
    {
      operationId: 'getHealth',
      method: 'GET',
      path: `${API_BASE_PATH}/health`,
      requiresAuth: false,
      async handle() {
        return jsonResponse(200, { status: 'ok' });
      },
    },

    // 2. POST /api/v1/auth/register
    {
      operationId: 'register',
      method: 'POST',
      path: `${API_BASE_PATH}/auth/register`,
      requiresAuth: false,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const parseErr = parseJsonRequired(req, requestId);
        if (parseErr) return parseErr;

        const validated = validateCredentials(req.jsonBody);
        if (!validated.ok) {
          return errorResponse(
            validated.status,
            validated.error.code,
            validated.error.message,
            requestId,
            validated.error.details,
          );
        }

        const normalizedEmail = validated.value.email.toLowerCase();
        if (state.usersByEmail.has(normalizedEmail)) {
          return errorResponse(
            409,
            'CONFLICT',
            'An account with this email already exists.',
            requestId,
            { field: 'email' },
          );
        }

        const id = state.nextId('user');
        const userRecord = {
          id,
          email: validated.value.email,
          mockPassword: validated.value.password,
        };
        state.usersById.set(id, userRecord);
        state.usersByEmail.set(normalizedEmail, userRecord);
        return jsonResponse(201, { id, email: userRecord.email });
      },
    },

    // 3. POST /api/v1/auth/login
    {
      operationId: 'login',
      method: 'POST',
      path: `${API_BASE_PATH}/auth/login`,
      requiresAuth: false,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const parseErr = parseJsonRequired(req, requestId);
        if (parseErr) return parseErr;

        const validated = validateCredentials(req.jsonBody);
        if (!validated.ok) {
          return errorResponse(
            validated.status,
            validated.error.code,
            validated.error.message,
            requestId,
            validated.error.details,
          );
        }

        const user = state.usersByEmail.get(validated.value.email.toLowerCase());
        if (!user || user.mockPassword !== validated.value.password) {
          return errorResponse(
            401,
            'UNAUTHORIZED',
            'Invalid email or password.',
            requestId,
          );
        }

        const token = state.nextId('tok');
        state.setActiveSession(token, user.id);
        return jsonResponse(
          200,
          { id: user.id, email: user.email },
          {
            'set-cookie': `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax`,
          },
        );
      },
    },

    // 4. POST /api/v1/auth/logout
    {
      operationId: 'logout',
      method: 'POST',
      path: `${API_BASE_PATH}/auth/logout`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const headerToken = parseSessionCookie(req.headers.cookie);
        state.revokeSession(headerToken);
        return {
          kind: 'empty',
          status: 204,
          headers: {
            'set-cookie': `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Max-Age=0`,
          },
        };
      },
    },

    // 5. GET /api/v1/auth/me
    {
      operationId: 'getCurrentUser',
      method: 'GET',
      path: `${API_BASE_PATH}/auth/me`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        return jsonResponse(200, user);
      },
    },

    // 6. GET /api/v1/garments
    {
      operationId: 'listGarments',
      method: 'GET',
      path: `${API_BASE_PATH}/garments`,
      requiresAuth: false,
      async handle(_req, { state }) {
        return jsonResponse(200, state.garments);
      },
    },

    // 7. GET /api/v1/materials
    {
      operationId: 'listMaterials',
      method: 'GET',
      path: `${API_BASE_PATH}/materials`,
      requiresAuth: false,
      async handle(_req, { state }) {
        return jsonResponse(200, state.materials);
      },
    },

    // 8. GET /api/v1/designs
    {
      operationId: 'listDesigns',
      method: 'GET',
      path: `${API_BASE_PATH}/designs`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }

        let limit = 20;
        if (req.query.limit !== undefined) {
          const parsed = Number(req.query.limit);
          if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
            return errorResponse(
              400,
              'BAD_REQUEST',
              'Query parameter limit must be an integer between 1 and 100.',
              requestId,
              { limit: req.query.limit },
            );
          }
          limit = parsed;
        }

        return jsonResponse(200, state.listOwnedDesigns(user.id, limit));
      },
    },

    // 9. POST /api/v1/designs
    {
      operationId: 'createDesign',
      method: 'POST',
      path: `${API_BASE_PATH}/designs`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const parseErr = parseJsonRequired(req, requestId);
        if (parseErr) return parseErr;

        const garment =
          typeof (req.jsonBody as { configuration?: { garmentId?: unknown } } | null)
            ?.configuration?.garmentId === 'string'
            ? state.getGarmentById(
                (req.jsonBody as { configuration: { garmentId: string } }).configuration.garmentId,
              )
            : undefined;

        const validated = validateDesignInput(req.jsonBody, {
          supportedRegions: garment?.availableRegions ?? GARMENT_REGIONS,
          supportedMaterialIds: state.getSupportedMaterialIds(),
        });
        if (!validated.ok) {
          return errorResponse(
            validated.status,
            validated.error.code,
            validated.error.message,
            requestId,
            validated.error.details,
          );
        }
        if (!state.getGarmentById(validated.value.configuration.garmentId)) {
          return errorResponse(
            422,
            'VALIDATION_ERROR',
            `Garment ${validated.value.configuration.garmentId} is not available in the catalog.`,
            requestId,
            { garmentId: validated.value.configuration.garmentId },
          );
        }

        const assetRefErr = validateDesignAssetReferences(
          validated.value.configuration,
          state.getOwnedAssetIds(user.id),
          requestId,
        );
        if (assetRefErr) return assetRefErr;

        const design: Design = {
          id: state.nextId('design'),
          name: validated.value.name,
          revision: 1,
          configuration: JSON.parse(JSON.stringify(validated.value.configuration)),
        };
        state.designs.set(design.id, { ownerId: user.id, design });
        return jsonResponse(201, design);
      },
    },

    // 10. GET /api/v1/designs/:id
    {
      operationId: 'getDesign',
      method: 'GET',
      path: `${API_BASE_PATH}/designs/:id`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const record = state.designs.get(req.params.id ?? '');
        if (!record || record.ownerId !== user.id) {
          return errorResponse(404, 'NOT_FOUND', 'Design not found.', requestId);
        }
        return jsonResponse(200, JSON.parse(JSON.stringify(record.design)));
      },
    },

    // 11. PUT /api/v1/designs/:id
    {
      operationId: 'updateDesign',
      method: 'PUT',
      path: `${API_BASE_PATH}/designs/:id`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const record = state.designs.get(req.params.id ?? '');
        if (!record || record.ownerId !== user.id) {
          return errorResponse(404, 'NOT_FOUND', 'Design not found.', requestId);
        }

        const parseErr = parseJsonRequired(req, requestId);
        if (parseErr) return parseErr;

        const targetGarmentId =
          typeof (req.jsonBody as { configuration?: { garmentId?: unknown } } | null)
            ?.configuration?.garmentId === 'string'
            ? (req.jsonBody as { configuration: { garmentId: string } }).configuration.garmentId
            : record.design.configuration.garmentId;
        const garment = state.getGarmentById(targetGarmentId);
        const validated = validateDesignInput(req.jsonBody, {
          supportedRegions: garment?.availableRegions ?? GARMENT_REGIONS,
          supportedMaterialIds: state.getSupportedMaterialIds(),
        });
        if (!validated.ok) {
          return errorResponse(
            validated.status,
            validated.error.code,
            validated.error.message,
            requestId,
            validated.error.details,
          );
        }
        if (!state.getGarmentById(validated.value.configuration.garmentId)) {
          return errorResponse(
            422,
            'VALIDATION_ERROR',
            `Garment ${validated.value.configuration.garmentId} is not available in the catalog.`,
            requestId,
            { garmentId: validated.value.configuration.garmentId },
          );
        }

        const assetRefErr = validateDesignAssetReferences(
          validated.value.configuration,
          state.getOwnedAssetIds(user.id),
          requestId,
        );
        if (assetRefErr) return assetRefErr;

        if (
          validated.value.expectedRevision !== undefined &&
          validated.value.expectedRevision !== record.design.revision
        ) {
          return errorResponse(
            409,
            'REVISION_CONFLICT',
            'Design revision mismatch; refresh before retrying.',
            requestId,
            {
              expectedRevision: validated.value.expectedRevision,
              currentRevision: record.design.revision,
            },
          );
        }

        const updated: Design = {
          id: record.design.id,
          name: validated.value.name,
          revision: record.design.revision + 1,
          configuration: JSON.parse(JSON.stringify(validated.value.configuration)),
        };
        record.design = updated;
        return jsonResponse(200, JSON.parse(JSON.stringify(updated)));
      },
    },

    // 12. DELETE /api/v1/designs/:id
    {
      operationId: 'deleteDesign',
      method: 'DELETE',
      path: `${API_BASE_PATH}/designs/:id`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const record = state.designs.get(req.params.id ?? '');
        if (!record || record.ownerId !== user.id) {
          return errorResponse(404, 'NOT_FOUND', 'Design not found.', requestId);
        }
        state.designs.delete(record.design.id);
        return { kind: 'empty', status: 204 };
      },
    },

    // 13. POST /api/v1/assets
    {
      operationId: 'uploadAsset',
      method: 'POST',
      path: `${API_BASE_PATH}/assets`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        if (!req.uploadedFile) {
          return errorResponse(
            400,
            'BAD_REQUEST',
            'Multipart form-data must include a file field.',
            requestId,
          );
        }

        const validated = validateAssetUpload({
          mime: req.uploadedFile.type,
          sizeBytes: req.uploadedFile.size,
        });
        if (!validated.ok) {
          return errorResponse(
            validated.status,
            validated.error.code,
            validated.error.message,
            requestId,
            validated.error.details,
          );
        }

        const buffer = await req.uploadedFile.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const asset: Asset = {
          id: state.nextId('asset'),
          mime: validated.value.mime,
          sizeBytes: validated.value.sizeBytes,
        };
        const stored = state.createOwnedAsset(
          user.id,
          asset,
          encodeBytesToBase64(bytes),
        );
        return jsonResponse(201, stored);
      },
    },

    // 14. GET /api/v1/assets/:id
    {
      operationId: 'getAsset',
      method: 'GET',
      path: `${API_BASE_PATH}/assets/:id`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const record = state.assets.get(req.params.id ?? '');
        if (!record || record.ownerId !== user.id) {
          return errorResponse(404, 'NOT_FOUND', 'Asset not found.', requestId);
        }
        return {
          kind: 'binary',
          status: 200,
          mime: record.asset.mime,
          bytes: decodeBase64ToBytes(record.sampleBase64),
          headers: { 'content-type': record.asset.mime },
        };
      },
    },

    // 15. DELETE /api/v1/assets/:id
    {
      operationId: 'deleteAsset',
      method: 'DELETE',
      path: `${API_BASE_PATH}/assets/:id`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const record = state.assets.get(req.params.id ?? '');
        if (!record || record.ownerId !== user.id) {
          return errorResponse(404, 'NOT_FOUND', 'Asset not found.', requestId);
        }
        if (state.isAssetReferenced(record.asset.id)) {
          return errorResponse(
            409,
            'CONFLICT',
            'Asset cannot be deleted while referenced by an existing design.',
            requestId,
            { assetId: record.asset.id },
          );
        }
        state.assets.delete(record.asset.id);
        return { kind: 'empty', status: 204 };
      },
    },

    // 16. POST /api/v1/ai/sessions
    {
      operationId: 'createAiSession',
      method: 'POST',
      path: `${API_BASE_PATH}/ai/sessions`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const parseErr = parseJsonRequired(req, requestId);
        if (parseErr) return parseErr;

        const validated = validateAiSessionInput(req.jsonBody);
        if (!validated.ok) {
          return errorResponse(
            validated.status,
            validated.error.code,
            validated.error.message,
            requestId,
            validated.error.details,
          );
        }

        const designRecord = state.designs.get(validated.value.designId);
        if (!designRecord || designRecord.ownerId !== user.id) {
          return errorResponse(404, 'NOT_FOUND', 'Design not found.', requestId);
        }

        const sessionId = state.nextId('session');
        state.aiSessions.set(sessionId, {
          id: sessionId,
          ownerId: user.id,
          designId: designRecord.design.id,
        });
        return jsonResponse(201, { id: sessionId });
      },
    },

    // 17. POST /api/v1/ai/sessions/:id/messages
    {
      operationId: 'sendAiMessage',
      method: 'POST',
      path: `${API_BASE_PATH}/ai/sessions/:id/messages`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const session = state.aiSessions.get(req.params.id ?? '');
        if (!session || session.ownerId !== user.id) {
          return errorResponse(404, 'NOT_FOUND', 'AI session not found.', requestId);
        }
        const parseErr = parseJsonRequired(req, requestId);
        if (parseErr) return parseErr;

        const validated = validateAiMessageInput(req.jsonBody);
        if (!validated.ok) {
          return errorResponse(
            validated.status,
            validated.error.code,
            validated.error.message,
            requestId,
            validated.error.details,
          );
        }

        const designRecord = state.designs.get(session.designId);
        if (!designRecord || designRecord.ownerId !== user.id) {
          return errorResponse(404, 'NOT_FOUND', 'Design not found.', requestId);
        }
        if (validated.value.baseRevision !== designRecord.design.revision) {
          return errorResponse(
            409,
            'REVISION_CONFLICT',
            'Design revision changed since message was composed.',
            requestId,
            {
              baseRevision: validated.value.baseRevision,
              currentRevision: designRecord.design.revision,
            },
          );
        }

        const ownedAssetIds = state.getOwnedAssetIds(user.id);
        const actions = interpretMockPrompt(validated.value.message, ownedAssetIds);
        const proposal: Proposal = {
          id: state.nextId('proposal'),
          designId: designRecord.design.id,
          baseRevision: designRecord.design.revision,
          status: 'pending',
          actions,
          requiresConfirmation: true,
        };

        const proposalCheck = validateProposal(proposal, {
          supportedRegions:
            state.getGarmentById(designRecord.design.configuration.garmentId)
              ?.availableRegions ?? GARMENT_REGIONS,
          supportedMaterialIds: state.getSupportedMaterialIds(),
          existingAssetIds: ownedAssetIds,
          forbidUiOnlyActions: true,
        });
        if (!proposalCheck.ok) {
          return errorResponse(
            422,
            'AI_INTERPRETATION_FAILED',
            proposalCheck.error.message,
            requestId,
            proposalCheck.error.details,
          );
        }

        const saved = state.createProposalRecord(user.id, proposalCheck.value);
        return jsonResponse(200, saved);
      },
    },

    // 18. POST /api/v1/ai/proposals/:id/confirm
    {
      operationId: 'confirmProposal',
      method: 'POST',
      path: `${API_BASE_PATH}/ai/proposals/:id/confirm`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const proposalRecord = state.proposals.get(req.params.id ?? '');
        if (!proposalRecord || proposalRecord.ownerId !== user.id) {
          return errorResponse(404, 'NOT_FOUND', 'Proposal not found.', requestId);
        }

        if (proposalRecord.proposal.status !== 'pending') {
          return errorResponse(
            409,
            'CONFLICT',
            `Proposal is already ${proposalRecord.proposal.status} and cannot be confirmed.`,
            requestId,
            { status: proposalRecord.proposal.status },
          );
        }

        const designRecord = state.designs.get(proposalRecord.proposal.designId);
        if (!designRecord || designRecord.ownerId !== user.id) {
          return errorResponse(404, 'NOT_FOUND', 'Target design not found.', requestId);
        }

        if (proposalRecord.proposal.baseRevision !== designRecord.design.revision) {
          proposalRecord.proposal.status = 'stale';
          return errorResponse(
            409,
            'REVISION_CONFLICT',
            'Proposal is stale because the design changed after preview.',
            requestId,
            {
              baseRevision: proposalRecord.proposal.baseRevision,
              currentRevision: designRecord.design.revision,
            },
          );
        }

        const applied = state.applyProposalActions(
          designRecord,
          proposalRecord.proposal.actions,
        );
        if (!applied.ok) {
          return errorResponse(
            applied.status,
            applied.error.code,
            applied.error.message,
            requestId,
            applied.error.details,
          );
        }

        proposalRecord.proposal.status = 'confirmed';
        return jsonResponse(200, applied.value);
      },
    },

    // 19. POST /api/v1/ai/proposals/:id/reject
    {
      operationId: 'rejectProposal',
      method: 'POST',
      path: `${API_BASE_PATH}/ai/proposals/:id/reject`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const proposalRecord = state.proposals.get(req.params.id ?? '');
        if (!proposalRecord || proposalRecord.ownerId !== user.id) {
          return errorResponse(404, 'NOT_FOUND', 'Proposal not found.', requestId);
        }
        if (proposalRecord.proposal.status !== 'pending') {
          return errorResponse(
            409,
            'CONFLICT',
            `Proposal is already ${proposalRecord.proposal.status}.`,
            requestId,
            { status: proposalRecord.proposal.status },
          );
        }
        proposalRecord.proposal.status = 'rejected';
        return { kind: 'empty', status: 204 };
      },
    },

    // 20. POST /api/v1/images/prints
    {
      operationId: 'generatePrint',
      method: 'POST',
      path: `${API_BASE_PATH}/images/prints`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const parseErr = parseJsonRequired(req, requestId);
        if (parseErr) return parseErr;

        const validated = validateGeneratePrintInput(req.jsonBody);
        if (!validated.ok) {
          return errorResponse(
            validated.status,
            validated.error.code,
            validated.error.message,
            requestId,
            validated.error.details,
          );
        }

        const tpl = proposalFixtures.defaultGeneratedPrint;
        const asset: Asset = {
          id: state.nextId('asset'),
          mime: tpl.mime,
          sizeBytes: tpl.sizeBytes,
        };
        const stored = state.createOwnedAsset(user.id, asset, tpl.sampleBase64);
        return jsonResponse(201, stored);
      },
    },

    // 21. POST /api/v1/images/patterns
    {
      operationId: 'generatePattern',
      method: 'POST',
      path: `${API_BASE_PATH}/images/patterns`,
      requiresAuth: true,
      async handle(req, { state }) {
        const requestId = state.nextRequestId();
        const user = state.resolveAuthenticatedUser(req.headers);
        if (!user) {
          return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.', requestId);
        }
        const parseErr = parseJsonRequired(req, requestId);
        if (parseErr) return parseErr;

        const validated = validateGeneratePatternInput(req.jsonBody);
        if (!validated.ok) {
          return errorResponse(
            validated.status,
            validated.error.code,
            validated.error.message,
            requestId,
            validated.error.details,
          );
        }

        const tpl = proposalFixtures.defaultGeneratedPattern;
        const asset: Asset = {
          id: state.nextId('asset'),
          mime: tpl.mime,
          sizeBytes: tpl.sizeBytes,
        };
        const stored = state.createOwnedAsset(user.id, asset, tpl.sampleBase64);
        return jsonResponse(201, stored);
      },
    },
  ];

  // Wrap every route with scenario interception & latency controls
  return routes.map((route) => ({
    ...route,
    async handle(req, ctx) {
      const delayMs = ctx.scenarios.resolveDelayMs(req.headers);
      if (delayMs > 0) {
        await waitDelay(delayMs);
      }

      const scenario = ctx.scenarios.resolveScenario(req.headers, route.path);
      if (scenario === 'network_error') {
        return {
          kind: 'network_error',
          message: 'Simulated network transport error.',
        };
      }
      const requestId = ctx.state.nextRequestId();
      const forcedError = ctx.scenarios.buildErrorForScenario(scenario, requestId);
      if (forcedError) {
        return jsonResponse(forcedError.status, forcedError.body, {
          'x-request-id': requestId,
        });
      }

      return route.handle(req, ctx);
    },
  }));
}
