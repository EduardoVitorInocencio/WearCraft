import {
  assertMockModeAllowed,
  type ResolvedApiModeConfig,
} from '../../config/apiMode.ts';
import type { WearCraftApiClient } from '../../services/apiClient.ts';
import type { LocalDesignStorage } from '../../services/localDesignStorage.ts';
import type { LocalMockSessionMarker } from '../../services/localStorageSchema.ts';
import { API_BASE_PATH } from '../../types/api.ts';
import type { Credentials, MockScenario, User } from '../../types/api.ts';
import type { MockRuntime } from './mswAdapter.ts';

export const AI_SIMULATION_PROFILE_NAMES = [
  'normal',
  'slow_ai',
  'ai_parse_failure',
  'image_generation_failed',
  'rate_limited',
  'offline_network',
] as const;

export type AiSimulationProfileName = (typeof AI_SIMULATION_PROFILE_NAMES)[number];

export interface AiSimulationProfile {
  readonly name: AiSimulationProfileName;
  readonly delayMs: number;
  readonly aiMessageScenario: MockScenario;
  readonly imagePrintScenario: MockScenario;
  readonly imagePatternScenario: MockScenario;
}

export const AI_SIMULATION_PROFILES: Record<AiSimulationProfileName, AiSimulationProfile> = {
  normal: {
    name: 'normal',
    delayMs: 0,
    aiMessageScenario: 'default',
    imagePrintScenario: 'default',
    imagePatternScenario: 'default',
  },
  slow_ai: {
    name: 'slow_ai',
    delayMs: 25,
    aiMessageScenario: 'default',
    imagePrintScenario: 'default',
    imagePatternScenario: 'default',
  },
  ai_parse_failure: {
    name: 'ai_parse_failure',
    delayMs: 0,
    aiMessageScenario: 'ai_parse_failure',
    imagePrintScenario: 'default',
    imagePatternScenario: 'default',
  },
  image_generation_failed: {
    name: 'image_generation_failed',
    delayMs: 0,
    aiMessageScenario: 'default',
    imagePrintScenario: 'image_generation_failed',
    imagePatternScenario: 'image_generation_failed',
  },
  rate_limited: {
    name: 'rate_limited',
    delayMs: 0,
    aiMessageScenario: 'rate_limited',
    imagePrintScenario: 'rate_limited',
    imagePatternScenario: 'rate_limited',
  },
  offline_network: {
    name: 'offline_network',
    delayMs: 0,
    aiMessageScenario: 'network_error',
    imagePrintScenario: 'network_error',
    imagePatternScenario: 'network_error',
  },
};

export function applyAiSimulationProfile(
  runtime: MockRuntime,
  profileName: AiSimulationProfileName,
  apiModeConfig: ResolvedApiModeConfig,
  overrideDelayMs?: number,
): AiSimulationProfile {
  assertMockModeAllowed(apiModeConfig);
  const profile = AI_SIMULATION_PROFILES[profileName];
  runtime.scenarios.reset();
  runtime.scenarios.setDelayMs(overrideDelayMs ?? profile.delayMs);
  runtime.scenarios.setScenario(
    profile.aiMessageScenario,
    `${API_BASE_PATH}/ai/sessions/:id/messages`,
  );
  runtime.scenarios.setScenario(
    profile.imagePrintScenario,
    `${API_BASE_PATH}/images/prints`,
  );
  runtime.scenarios.setScenario(
    profile.imagePatternScenario,
    `${API_BASE_PATH}/images/patterns`,
  );
  return profile;
}

export interface LabeledMockAuthController {
  readonly isSimulated: true;
  readonly label: 'SIMULATED_MOCK_SESSION_DEV_ONLY';
  login(credentials: Credentials): Promise<{ user: User; marker: LocalMockSessionMarker }>;
  logout(): Promise<void>;
  getStoredMarker(): Promise<LocalMockSessionMarker | null>;
}

/**
 * Clearly labeled mock authentication helper for development and tests.
 * Forbidden in production/real mode via assertMockModeAllowed; logout clears only
 * the simulated session marker without deleting local anonymous drafts.
 */
export function createLabeledMockAuthController(
  client: WearCraftApiClient,
  localStorage: LocalDesignStorage,
  apiModeConfig: ResolvedApiModeConfig,
): LabeledMockAuthController {
  assertMockModeAllowed(apiModeConfig);

  return {
    isSimulated: true,
    label: 'SIMULATED_MOCK_SESSION_DEV_ONLY',

    async login(credentials: Credentials) {
      assertMockModeAllowed(apiModeConfig);
      const res = await client.auth.login(credentials);
      if (!res.ok) {
        throw new Error(`Mock login failed (${res.status}): ${res.error.message}`);
      }
      const marker = await localStorage.saveMockSession(
        {
          userId: res.data.id,
          email: res.data.email,
          token: `mock-marker-${res.data.id}`,
          establishedAt: new Date().toISOString(),
        },
        apiModeConfig,
      );
      return { user: res.data, marker };
    },

    async logout() {
      assertMockModeAllowed(apiModeConfig);
      await client.auth.logout();
      await localStorage.clearMockSession();
    },

    async getStoredMarker() {
      return localStorage.getMockSession(apiModeConfig);
    },
  };
}
