import { errorFixtures } from '../fixtures/index.ts';
import { MOCK_HEADERS, MOCK_SCENARIOS } from '../../types/api.ts';
import type { ApiErrorEnvelope, MockScenario } from '../../types/api.ts';

export interface MockScenarioError {
  status: number;
  body: ApiErrorEnvelope;
}

const SCENARIO_TO_FIXTURE_KEY: Partial<Record<MockScenario, string>> = {
  bad_request: 'badRequest',
  unauthorized: 'unauthorized',
  forbidden: 'forbidden',
  not_found: 'notFound',
  revision_conflict: 'revisionConflict',
  conflict: 'conflict',
  payload_too_large: 'payloadTooLarge',
  validation_error: 'validationError',
  ai_parse_failure: 'aiParseFailure',
  rate_limited: 'rateLimited',
  server_error: 'serverError',
  image_generation_failed: 'imageGenerationFailed',
};

const MAX_SIMULATED_DELAY_MS = 30_000;

export function isValidMockScenario(value: unknown): value is MockScenario {
  return (
    typeof value === 'string' &&
    (MOCK_SCENARIOS as readonly string[]).includes(value)
  );
}

export function normalizeHeaders(
  headers?: HeadersInit | Record<string, string>,
): Record<string, string> {
  const result: Record<string, string> = {};
  if (!headers) return result;
  if (headers instanceof Headers) {
    headers.forEach((value, key) => {
      result[key.toLowerCase()] = value;
    });
    return result;
  }
  if (Array.isArray(headers)) {
    for (const [key, value] of headers) {
      result[key.toLowerCase()] = value;
    }
    return result;
  }
  for (const [key, value] of Object.entries(headers)) {
    if (value !== undefined) {
      result[key.toLowerCase()] = String(value);
    }
  }
  return result;
}

export interface MockScenarioController {
  setScenario(scenario: MockScenario, routePath?: string): void;
  setDelayMs(delayMs: number): void;
  reset(): void;
  resolveScenario(headers: Record<string, string>, routePath: string): MockScenario;
  resolveDelayMs(headers: Record<string, string>): number;
  buildErrorForScenario(
    scenario: MockScenario,
    requestId: string,
  ): MockScenarioError | null;
}

export function createScenarioController(): MockScenarioController {
  let globalScenario: MockScenario = 'default';
  let globalDelayMs = 0;
  const routeScenarios = new Map<string, MockScenario>();

  return {
    setScenario(scenario: MockScenario, routePath?: string) {
      if (routePath) {
        routeScenarios.set(routePath, scenario);
      } else {
        globalScenario = scenario;
      }
    },

    setDelayMs(delayMs: number) {
      if (!Number.isFinite(delayMs) || delayMs < 0) {
        globalDelayMs = 0;
        return;
      }
      globalDelayMs = Math.min(Math.floor(delayMs), MAX_SIMULATED_DELAY_MS);
    },

    reset() {
      globalScenario = 'default';
      globalDelayMs = 0;
      routeScenarios.clear();
    },

    resolveScenario(headers: Record<string, string>, routePath: string): MockScenario {
      const headerValue = headers[MOCK_HEADERS.scenario];
      if (headerValue && isValidMockScenario(headerValue)) {
        return headerValue;
      }
      const routeOverride = routeScenarios.get(routePath);
      if (routeOverride) {
        return routeOverride;
      }
      return globalScenario;
    },

    resolveDelayMs(headers: Record<string, string>): number {
      const raw = headers[MOCK_HEADERS.delayMs];
      if (raw !== undefined) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed >= 0) {
          return Math.min(Math.floor(parsed), MAX_SIMULATED_DELAY_MS);
        }
      }
      return globalDelayMs;
    },

    buildErrorForScenario(
      scenario: MockScenario,
      requestId: string,
    ): MockScenarioError | null {
      const fixtureKey = SCENARIO_TO_FIXTURE_KEY[scenario];
      if (!fixtureKey) return null;
      const fixture = errorFixtures[fixtureKey];
      if (!fixture) return null;
      return {
        status: fixture.status,
        body: {
          error: {
            ...fixture.body.error,
            requestId,
          },
        },
      };
    },
  };
}

export async function waitDelay(ms: number): Promise<void> {
  if (ms <= 0) return;
  await new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}
