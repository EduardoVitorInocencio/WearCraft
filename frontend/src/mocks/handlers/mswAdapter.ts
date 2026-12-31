import { createMockState, type MockStateStore } from './mockState.ts';
import {
  createMockRouteDescriptors,
  type HttpMethod,
  type MockHttpRequest,
  type MockHttpResponse,
  type MockRouteContext,
  type MockRouteDescriptor,
  type MockUploadedFile,
} from './routes.ts';
import {
  createScenarioController,
  normalizeHeaders,
  type MockScenarioController,
} from './scenarioControl.ts';

/**
 * Minimal structural interface matching MSW v2 `http` namespace (`import { http } from 'msw'`).
 * Allows binding all contract-validated route descriptors without installing `msw` before P02-T001.
 */
export interface MswResolverInfo {
  request: Request;
  params: Record<string, string | readonly string[] | undefined>;
}

export type MswResolver<TResponse> = (info: MswResolverInfo) => Promise<TResponse> | TResponse;

export interface MswHttpLike<THandler, TResponse> {
  get(path: string, resolver: MswResolver<TResponse>): THandler;
  post(path: string, resolver: MswResolver<TResponse>): THandler;
  put(path: string, resolver: MswResolver<TResponse>): THandler;
  delete(path: string, resolver: MswResolver<TResponse>): THandler;
}

export interface MswResponseFactory<TResponse> {
  json(body: unknown, init?: ResponseInit): TResponse;
  arrayBuffer(body: ArrayBuffer, init?: ResponseInit): TResponse;
  empty(init?: ResponseInit): TResponse;
  networkError(): TResponse;
}

export interface MockRuntime {
  state: MockStateStore;
  scenarios: MockScenarioController;
  routes: MockRouteDescriptor[];
  reset(): void;
}

export function createMockRuntime(): MockRuntime {
  const state = createMockState();
  const scenarios = createScenarioController();
  const routes = createMockRouteDescriptors();
  return {
    state,
    scenarios,
    routes,
    reset() {
      state.reset();
      scenarios.reset();
    },
  };
}

function extractQueryParams(url: URL): Record<string, string> {
  const query: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });
  return query;
}

function coerceParams(
  raw: Record<string, string | readonly string[] | undefined>,
): Record<string, string> {
  const params: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string') {
      params[key] = value;
    } else if (Array.isArray(value) && typeof value[0] === 'string') {
      params[key] = value[0];
    }
  }
  return params;
}

async function parseFetchRequest(
  request: Request,
  params: Record<string, string>,
): Promise<MockHttpRequest> {
  const url = new URL(request.url, 'http://localhost');
  const headers = normalizeHeaders(request.headers);
  const contentType = headers['content-type'] ?? '';
  const method = request.method.toUpperCase() as HttpMethod;

  let jsonBody: unknown = undefined;
  let rawBodyError = false;
  let uploadedFile: MockUploadedFile | null = null;

  if (method === 'POST' || method === 'PUT') {
    if (contentType.includes('multipart/form-data')) {
      try {
        const form = await request.formData();
        const fileEntry = form.get('file');
        if (fileEntry && typeof fileEntry !== 'string') {
          uploadedFile = fileEntry;
        }
      } catch {
        uploadedFile = null;
      }
    } else {
      const text = await request.text();
      if (text.trim().length > 0) {
        try {
          jsonBody = JSON.parse(text);
        } catch {
          rawBodyError = true;
        }
      }
    }
  }

  return {
    method,
    path: url.pathname,
    params,
    query: extractQueryParams(url),
    headers,
    jsonBody,
    rawBodyError,
    uploadedFile,
  };
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function mapMockResponseToFactory<TResponse>(
  result: MockHttpResponse,
  factory: MswResponseFactory<TResponse>,
): TResponse {
  switch (result.kind) {
    case 'json':
      return factory.json(result.body, {
        status: result.status,
        headers: result.headers,
      });
    case 'empty':
      return factory.empty({
        status: result.status,
        headers: result.headers,
      });
    case 'binary':
      return factory.arrayBuffer(toArrayBuffer(result.bytes), {
        status: result.status,
        headers: { 'content-type': result.mime, ...result.headers },
      });
    case 'network_error':
      return factory.networkError();
  }
}

/**
 * Registers all contract-validated WearCraft routes onto an MSW v2 `http` router.
 *
 * Example usage once `msw` is installed in P02:
 *   import { http, HttpResponse } from 'msw';
 *   const runtime = createMockRuntime();
 *   const handlers = createMswHandlers(http, {
 *     json: (b, i) => HttpResponse.json(b, i),
 *     arrayBuffer: (b, i) => HttpResponse.arrayBuffer(b, i),
 *     empty: (i) => new HttpResponse(null, i),
 *     networkError: () => HttpResponse.error(),
 *   }, runtime);
 */
export function createMswHandlers<THandler, TResponse>(
  httpAdapter: MswHttpLike<THandler, TResponse>,
  responseFactory: MswResponseFactory<TResponse>,
  runtime: MockRuntime = createMockRuntime(),
): THandler[] {
  const ctx: MockRouteContext = {
    state: runtime.state,
    scenarios: runtime.scenarios,
  };

  return runtime.routes.map((route) => {
    const resolver: MswResolver<TResponse> = async ({ request, params }) => {
      const normalizedReq = await parseFetchRequest(request, coerceParams(params));
      const mockRes = await route.handle(normalizedReq, ctx);
      return mapMockResponseToFactory(mockRes, responseFactory);
    };

    switch (route.method) {
      case 'GET':
        return httpAdapter.get(route.path, resolver);
      case 'POST':
        return httpAdapter.post(route.path, resolver);
      case 'PUT':
        return httpAdapter.put(route.path, resolver);
      case 'DELETE':
        return httpAdapter.delete(route.path, resolver);
    }
  });
}

function matchPathPattern(
  pattern: string,
  actualPath: string,
): Record<string, string> | null {
  const patternParts = pattern.split('/').filter(Boolean);
  const actualParts = actualPath.split('/').filter(Boolean);
  if (patternParts.length !== actualParts.length) return null;

  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    const expected = patternParts[i]!;
    const actual = actualParts[i]!;
    if (expected.startsWith(':')) {
      params[expected.slice(1)] = decodeURIComponent(actual);
    } else if (expected !== actual) {
      return null;
    }
  }
  return params;
}

/**
 * Fetch-compatible dispatcher backed by the exact same pure route handlers as MSW.
 * Enables contract integration testing in Node.js before Vite/MSW installation in P02.
 */
export function createMockFetch(
  runtime: MockRuntime = createMockRuntime(),
): typeof fetch {
  const ctx: MockRouteContext = {
    state: runtime.state,
    scenarios: runtime.scenarios,
  };

  return async function mockFetch(
    input: string | URL | Request,
    init?: RequestInit,
  ): Promise<Response> {
    const urlStr =
      typeof input === 'string'
        ? input.startsWith('http://') || input.startsWith('https://')
          ? input
          : `http://localhost${input.startsWith('/') ? input : `/${input}`}`
        : input instanceof URL
          ? input.toString()
          : input.url;

    const request =
      input instanceof Request ? input : new Request(urlStr, init);
    const url = new URL(request.url, 'http://localhost');
    const method = request.method.toUpperCase() as HttpMethod;

    for (const route of runtime.routes) {
      if (route.method !== method) continue;
      const params = matchPathPattern(route.path, url.pathname);
      if (!params) continue;

      const normalizedReq = await parseFetchRequest(request, params);
      const mockRes = await route.handle(normalizedReq, ctx);

      if (mockRes.kind === 'network_error') {
        throw new TypeError(mockRes.message);
      }
      if (mockRes.kind === 'empty') {
        return new Response(null, {
          status: mockRes.status,
          headers: mockRes.headers,
        });
      }
      if (mockRes.kind === 'binary') {
        return new Response(toArrayBuffer(mockRes.bytes), {
          status: mockRes.status,
          headers: { 'content-type': mockRes.mime, ...mockRes.headers },
        });
      }
      return new Response(JSON.stringify(mockRes.body), {
        status: mockRes.status,
        headers: { 'content-type': 'application/json', ...mockRes.headers },
      });
    }

    const requestId = runtime.state.nextRequestId();
    return new Response(
      JSON.stringify({
        error: {
          code: 'NOT_FOUND',
          message: `No contract route matched ${method} ${url.pathname}.`,
          requestId,
        },
      }),
      {
        status: 404,
        headers: { 'content-type': 'application/json', 'x-request-id': requestId },
      },
    );
  };
}
