import {
  ALLOWED_IMAGE_MIMES,
  API_BASE_PATH,
  ERROR_CODES,
} from '../types/api.ts';
import type {
  AiMessageInput,
  AiSessionInput,
  AiSessionResponse,
  AllowedImageMime,
  ApiErrorPayload,
  ApiResult,
  Asset,
  AssetBinaryResponse,
  Credentials,
  Design,
  DesignInput,
  ErrorCode,
  Garment,
  GeneratePatternInput,
  GeneratePrintInput,
  HealthResponse,
  Id,
  ListDesignsQuery,
  Material,
  Proposal,
  User,
} from '../types/api.ts';

export interface ApiClientConfig {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  defaultHeaders?: Record<string, string>;
  credentials?: RequestCredentials;
}

export interface ApiRequestOptions {
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly requestId?: string;
  readonly details?: Record<string, unknown>;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = payload.code;
    this.requestId = payload.requestId;
    this.details = payload.details;
  }

  toSafePayload(): ApiErrorPayload {
    return {
      code: this.code,
      message: this.message,
      ...(this.requestId ? { requestId: this.requestId } : {}),
      ...(this.details ? { details: this.details } : {}),
    };
  }
}

export function unwrapApiResult<T>(result: ApiResult<T>): T {
  if (!result.ok) {
    throw new ApiClientError(result.status, result.error);
  }
  return result.data;
}

function headersToRecord(headers: Headers): Record<string, string> {
  const out: Record<string, string> = {};
  headers.forEach((value, key) => {
    out[key.toLowerCase()] = value;
  });
  return out;
}

function isErrorCode(value: unknown): value is ErrorCode {
  return (
    typeof value === 'string' &&
    (ERROR_CODES as readonly string[]).includes(value)
  );
}

function fallbackErrorCodeForStatus(status: number): ErrorCode {
  switch (status) {
    case 400:
      return 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CONFLICT';
    case 413:
      return 'PAYLOAD_TOO_LARGE';
    case 422:
      return 'VALIDATION_ERROR';
    case 429:
      return 'RATE_LIMITED';
    case 503:
      return 'IMAGE_GENERATION_FAILED';
    default:
      return 'INTERNAL_ERROR';
  }
}

function extractSafeErrorPayload(
  status: number,
  body: unknown,
  headers: Record<string, string>,
): ApiErrorPayload {
  const requestIdFromHeader = headers['x-request-id'];

  if (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof (body as { error?: unknown }).error === 'object' &&
    (body as { error?: unknown }).error !== null
  ) {
    const raw = (body as { error: Record<string, unknown> }).error;
    const code = isErrorCode(raw.code)
      ? raw.code
      : fallbackErrorCodeForStatus(status);
    const message =
      typeof raw.message === 'string' && raw.message.trim().length > 0
        ? raw.message
        : `Request failed with status ${status}.`;
    const requestId =
      typeof raw.requestId === 'string' && raw.requestId.length > 0
        ? raw.requestId
        : requestIdFromHeader;
    const details =
      typeof raw.details === 'object' &&
      raw.details !== null &&
      !Array.isArray(raw.details)
        ? (raw.details as Record<string, unknown>)
        : undefined;

    return {
      code,
      message,
      ...(requestId ? { requestId } : {}),
      ...(details ? { details } : {}),
    };
  }

  return {
    code: fallbackErrorCodeForStatus(status),
    message: `Request failed with status ${status}.`,
    ...(requestIdFromHeader ? { requestId: requestIdFromHeader } : {}),
  };
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
}

export interface WearCraftApiClient {
  readonly health: {
    get(options?: ApiRequestOptions): Promise<ApiResult<HealthResponse>>;
  };
  readonly auth: {
    register(
      credentials: Credentials,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<User>>;
    login(
      credentials: Credentials,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<User>>;
    logout(options?: ApiRequestOptions): Promise<ApiResult<void>>;
    getCurrentUser(options?: ApiRequestOptions): Promise<ApiResult<User>>;
  };
  readonly catalog: {
    listGarments(options?: ApiRequestOptions): Promise<ApiResult<Garment[]>>;
    listMaterials(options?: ApiRequestOptions): Promise<ApiResult<Material[]>>;
  };
  readonly designs: {
    list(
      query?: ListDesignsQuery,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<Design[]>>;
    create(
      input: DesignInput,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<Design>>;
    get(id: Id, options?: ApiRequestOptions): Promise<ApiResult<Design>>;
    update(
      id: Id,
      input: DesignInput,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<Design>>;
    delete(id: Id, options?: ApiRequestOptions): Promise<ApiResult<void>>;
  };
  readonly assets: {
    upload(
      file: Blob | File,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<Asset>>;
    get(
      id: Id,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<AssetBinaryResponse>>;
    delete(id: Id, options?: ApiRequestOptions): Promise<ApiResult<void>>;
  };
  readonly ai: {
    createSession(
      input: AiSessionInput,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<AiSessionResponse>>;
    sendMessage(
      sessionId: Id,
      input: AiMessageInput,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<Proposal>>;
    confirmProposal(
      proposalId: Id,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<Design>>;
    rejectProposal(
      proposalId: Id,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<void>>;
  };
  readonly images: {
    generatePrint(
      input: GeneratePrintInput,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<Asset>>;
    generatePattern(
      input: GeneratePatternInput,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<Asset>>;
  };
}

export function createApiClient(config: ApiClientConfig = {}): WearCraftApiClient {
  const baseUrl = normalizeBaseUrl(config.baseUrl ?? API_BASE_PATH);
  const fetchFn = config.fetchImpl ?? globalThis.fetch.bind(globalThis);
  const defaultHeaders = config.defaultHeaders ?? {};
  const credentials = config.credentials ?? 'include';

  async function execute(
    path: string,
    init: RequestInit,
    options?: ApiRequestOptions,
  ): Promise<{ ok: true; response: Response } | { ok: false; result: ApiResult<never> }> {
    const headers: Record<string, string> = {
      ...defaultHeaders,
      ...(init.headers as Record<string, string> | undefined),
      ...options?.headers,
    };

    try {
      const response = await fetchFn(`${baseUrl}${path}`, {
        ...init,
        headers,
        credentials,
        signal: options?.signal,
      });
      return { ok: true, response };
    } catch {
      return {
        ok: false,
        result: {
          ok: false,
          status: 0,
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Network request failed.',
          },
          headers: {},
        },
      };
    }
  }

  async function parseErrorResponse(response: Response): Promise<ApiResult<never>> {
    const headers = headersToRecord(response.headers);
    let body: unknown = null;
    try {
      const text = await response.text();
      if (text.trim().length > 0) {
        body = JSON.parse(text);
      }
    } catch {
      body = null;
    }
    return {
      ok: false,
      status: response.status,
      error: extractSafeErrorPayload(response.status, body, headers),
      headers,
    };
  }

  async function requestJson<T>(
    method: 'GET' | 'POST' | 'PUT',
    path: string,
    body?: unknown,
    options?: ApiRequestOptions,
  ): Promise<ApiResult<T>> {
    const init: RequestInit = {
      method,
      headers: {
        accept: 'application/json',
        ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    };

    const exec = await execute(path, init, options);
    if (!exec.ok) return exec.result;

    const { response } = exec;
    const headers = headersToRecord(response.headers);
    if (!response.ok) {
      return parseErrorResponse(response);
    }

    try {
      const data = (await response.json()) as T;
      return { ok: true, status: response.status, data, headers };
    } catch {
      return {
        ok: false,
        status: response.status,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Response payload could not be parsed as JSON.',
          ...(headers['x-request-id'] ? { requestId: headers['x-request-id'] } : {}),
        },
        headers,
      };
    }
  }

  async function requestEmpty(
    method: 'POST' | 'DELETE',
    path: string,
    options?: ApiRequestOptions,
  ): Promise<ApiResult<void>> {
    const exec = await execute(path, { method }, options);
    if (!exec.ok) return exec.result;

    const { response } = exec;
    if (!response.ok) {
      return parseErrorResponse(response);
    }
    return {
      ok: true,
      status: response.status,
      data: undefined,
      headers: headersToRecord(response.headers),
    };
  }

  async function requestBinary(
    path: string,
    options?: ApiRequestOptions,
  ): Promise<ApiResult<AssetBinaryResponse>> {
    const exec = await execute(
      path,
      {
        method: 'GET',
        headers: { accept: 'image/png, image/jpeg, image/webp' },
      },
      options,
    );
    if (!exec.ok) return exec.result;

    const { response } = exec;
    const headers = headersToRecord(response.headers);
    if (!response.ok) {
      return parseErrorResponse(response);
    }

    const rawContentType = (headers['content-type'] ?? '').split(';')[0]!.trim();
    if (!(ALLOWED_IMAGE_MIMES as readonly string[]).includes(rawContentType)) {
      return {
        ok: false,
        status: response.status,
        error: {
          code: 'VALIDATION_ERROR',
          message: `Unexpected binary asset MIME type: ${rawContentType || 'unknown'}.`,
        },
        headers,
      };
    }

    const buffer = await response.arrayBuffer();
    return {
      ok: true,
      status: response.status,
      data: {
        mime: rawContentType as AllowedImageMime,
        bytes: new Uint8Array(buffer),
      },
      headers,
    };
  }

  return {
    health: {
      get: (options) => requestJson<HealthResponse>('GET', '/health', undefined, options),
    },
    auth: {
      register: (credentialsPayload, options) =>
        requestJson<User>('POST', '/auth/register', credentialsPayload, options),
      login: (credentialsPayload, options) =>
        requestJson<User>('POST', '/auth/login', credentialsPayload, options),
      logout: (options) => requestEmpty('POST', '/auth/logout', options),
      getCurrentUser: (options) =>
        requestJson<User>('GET', '/auth/me', undefined, options),
    },
    catalog: {
      listGarments: (options) =>
        requestJson<Garment[]>('GET', '/garments', undefined, options),
      listMaterials: (options) =>
        requestJson<Material[]>('GET', '/materials', undefined, options),
    },
    designs: {
      list: (query, options) => {
        const suffix =
          query?.limit !== undefined
            ? `?limit=${encodeURIComponent(String(query.limit))}`
            : '';
        return requestJson<Design[]>('GET', `/designs${suffix}`, undefined, options);
      },
      create: (input, options) =>
        requestJson<Design>('POST', '/designs', input, options),
      get: (id, options) =>
        requestJson<Design>('GET', `/designs/${encodeURIComponent(id)}`, undefined, options),
      update: (id, input, options) =>
        requestJson<Design>('PUT', `/designs/${encodeURIComponent(id)}`, input, options),
      delete: (id, options) =>
        requestEmpty('DELETE', `/designs/${encodeURIComponent(id)}`, options),
    },
    assets: {
      upload: async (file, options) => {
        const formData = new FormData();
        formData.append('file', file);
        const exec = await execute(
          '/assets',
          {
            method: 'POST',
            headers: { accept: 'application/json' },
            body: formData,
          },
          options,
        );
        if (!exec.ok) return exec.result;
        const { response } = exec;
        const headers = headersToRecord(response.headers);
        if (!response.ok) {
          return parseErrorResponse(response);
        }
        const data = (await response.json()) as Asset;
        return { ok: true, status: response.status, data, headers };
      },
      get: (id, options) =>
        requestBinary(`/assets/${encodeURIComponent(id)}`, options),
      delete: (id, options) =>
        requestEmpty('DELETE', `/assets/${encodeURIComponent(id)}`, options),
    },
    ai: {
      createSession: (input, options) =>
        requestJson<AiSessionResponse>('POST', '/ai/sessions', input, options),
      sendMessage: (sessionId, input, options) =>
        requestJson<Proposal>(
          'POST',
          `/ai/sessions/${encodeURIComponent(sessionId)}/messages`,
          input,
          options,
        ),
      confirmProposal: (proposalId, options) =>
        requestJson<Design>(
          'POST',
          `/ai/proposals/${encodeURIComponent(proposalId)}/confirm`,
          undefined,
          options,
        ),
      rejectProposal: (proposalId, options) =>
        requestEmpty(
          'POST',
          `/ai/proposals/${encodeURIComponent(proposalId)}/reject`,
          options,
        ),
    },
    images: {
      generatePrint: (input, options) =>
        requestJson<Asset>('POST', '/images/prints', input, options),
      generatePattern: (input, options) =>
        requestJson<Asset>('POST', '/images/patterns', input, options),
    },
  };
}
