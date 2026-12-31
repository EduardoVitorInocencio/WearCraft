import { API_BASE_PATH } from '../types/api.ts';

export const API_MODES = ['mock', 'real'] as const;
export type ApiMode = (typeof API_MODES)[number];

export const API_MODE_ERROR_CODES = [
  'MOCK_MODE_FORBIDDEN_IN_PRODUCTION',
  'INVALID_API_MODE',
  'MISSING_API_BASE_URL',
  'INVALID_API_BASE_URL',
  'MOCK_FEATURE_FORBIDDEN',
] as const;

export type ApiModeErrorCode = (typeof API_MODE_ERROR_CODES)[number];

export class ApiModeConfigurationError extends Error {
  readonly code: ApiModeErrorCode;
  readonly details?: Record<string, unknown>;

  constructor(
    code: ApiModeErrorCode,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiModeConfigurationError';
    this.code = code;
    this.details = details;
  }
}

export interface ApiModeEnvInput {
  VITE_API_MODE?: string;
  VITE_API_BASE_URL?: string;
  MODE?: string;
  PROD?: boolean;
  DEV?: boolean;
}

export type AuthBoundaryLabel =
  | 'REAL_BACKEND_SESSION'
  | 'SIMULATED_MOCK_SESSION_DEV_ONLY';

export interface ResolvedApiModeConfig {
  readonly mode: ApiMode;
  readonly apiBaseUrl: string;
  readonly isProduction: boolean;
  readonly shouldStartMsw: boolean;
  readonly allowMockAuth: boolean;
  readonly allowMockScenarioHeaders: boolean;
  readonly authBoundaryLabel: AuthBoundaryLabel;
}

export type ApiModeResolutionResult =
  | { ok: true; config: ResolvedApiModeConfig }
  | {
      ok: false;
      error: {
        code: ApiModeErrorCode;
        message: string;
        details?: Record<string, unknown>;
      };
    };

function isValidApiBaseUrl(rawUrl: string): boolean {
  if (rawUrl.length === 0 || /\s/.test(rawUrl)) return false;

  // Allow safe same-origin relative paths like "/api/v1" (disallow protocol-relative "//...")
  if (rawUrl.startsWith('/')) {
    return !rawUrl.startsWith('//');
  }

  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  return trimmed.length > 1 && trimmed.endsWith('/')
    ? trimmed.slice(0, -1)
    : trimmed;
}

function detectProduction(env: ApiModeEnvInput): boolean {
  if (env.PROD === true) return true;
  if (typeof env.MODE === 'string' && env.MODE.trim().toLowerCase() === 'production') {
    return true;
  }
  return false;
}

/**
 * Resolves explicit VITE_API_MODE and VITE_API_BASE_URL with strict fail-closed rules.
 *
 * - Production builds MUST specify VITE_API_MODE=real and a valid VITE_API_BASE_URL.
 * - Production builds NEVER allow mock mode, MSW workers, or mock credentials.
 * - Development/test environments still require explicit VITE_API_MODE selection (no silent fallback).
 */
export function resolveApiModeConfig(env: ApiModeEnvInput): ResolvedApiModeConfig {
  const isProduction = detectProduction(env);
  const rawMode = typeof env.VITE_API_MODE === 'string' ? env.VITE_API_MODE.trim() : '';

  if (rawMode !== 'mock' && rawMode !== 'real') {
    throw new ApiModeConfigurationError(
      'INVALID_API_MODE',
      `VITE_API_MODE must be explicitly set to "mock" or "real" (received: ${JSON.stringify(env.VITE_API_MODE ?? '')}).`,
      { received: env.VITE_API_MODE ?? null, isProduction },
    );
  }

  if (isProduction && rawMode === 'mock') {
    throw new ApiModeConfigurationError(
      'MOCK_MODE_FORBIDDEN_IN_PRODUCTION',
      'VITE_API_MODE=mock is strictly forbidden in production builds. Configure VITE_API_MODE=real and VITE_API_BASE_URL.',
      { mode: rawMode, isProduction: true },
    );
  }

  const rawBaseUrl =
    typeof env.VITE_API_BASE_URL === 'string' ? env.VITE_API_BASE_URL.trim() : '';

  if (rawMode === 'real') {
    if (rawBaseUrl.length === 0) {
      throw new ApiModeConfigurationError(
        'MISSING_API_BASE_URL',
        'VITE_API_BASE_URL is required when VITE_API_MODE=real.',
        { mode: rawMode, isProduction },
      );
    }
    if (!isValidApiBaseUrl(rawBaseUrl)) {
      throw new ApiModeConfigurationError(
        'INVALID_API_BASE_URL',
        `VITE_API_BASE_URL must be an absolute http(s) URL or a relative /path (received: ${JSON.stringify(rawBaseUrl)}).`,
        { apiBaseUrl: rawBaseUrl },
      );
    }

    return Object.freeze({
      mode: 'real',
      apiBaseUrl: normalizeBaseUrl(rawBaseUrl),
      isProduction,
      shouldStartMsw: false,
      allowMockAuth: false,
      allowMockScenarioHeaders: false,
      authBoundaryLabel: 'REAL_BACKEND_SESSION',
    });
  }

  const effectiveMockBase = rawBaseUrl.length > 0 ? rawBaseUrl : API_BASE_PATH;
  if (!isValidApiBaseUrl(effectiveMockBase)) {
    throw new ApiModeConfigurationError(
      'INVALID_API_BASE_URL',
      `VITE_API_BASE_URL is malformed (received: ${JSON.stringify(effectiveMockBase)}).`,
      { apiBaseUrl: effectiveMockBase },
    );
  }

  return Object.freeze({
    mode: 'mock',
    apiBaseUrl: normalizeBaseUrl(effectiveMockBase),
    isProduction: false,
    shouldStartMsw: true,
    allowMockAuth: true,
    allowMockScenarioHeaders: true,
    authBoundaryLabel: 'SIMULATED_MOCK_SESSION_DEV_ONLY',
  });
}

export function safeResolveApiModeConfig(
  env: ApiModeEnvInput,
): ApiModeResolutionResult {
  try {
    return { ok: true, config: resolveApiModeConfig(env) };
  } catch (err) {
    if (err instanceof ApiModeConfigurationError) {
      return {
        ok: false,
        error: {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {}),
        },
      };
    }
    return {
      ok: false,
      error: {
        code: 'INVALID_API_MODE',
        message: 'Failed to resolve API mode configuration.',
      },
    };
  }
}

export function assertMockModeAllowed(config: ResolvedApiModeConfig): void {
  if (config.isProduction || config.mode !== 'mock' || !config.shouldStartMsw) {
    throw new ApiModeConfigurationError(
      'MOCK_FEATURE_FORBIDDEN',
      'Mock workers, mock credentials, and scenario headers are disabled outside explicit non-production mock mode.',
      {
        mode: config.mode,
        isProduction: config.isProduction,
      },
    );
  }
}
