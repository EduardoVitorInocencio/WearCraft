import {
  assetFixtures,
  catalogFixtures,
  designFixtures,
  proposalFixtures,
  userFixtures,
} from '../fixtures/index.ts';
import type {
  MockAiSessionRecord,
  MockAssetRecord,
  MockDesignRecord,
  MockProposalRecord,
  MockUserRecord,
} from '../fixtures/index.ts';
import {
  validateDesignAction,
  type ValidationResult,
} from './contractValidator.ts';
import {
  GARMENT_REGIONS,
  SESSION_COOKIE_NAME,
} from '../../types/api.ts';
import type {
  Asset,
  Design,
  DesignAction,
  Garment,
  GarmentRegionId,
  Material,
  PrintConfiguration,
  Proposal,
  User,
} from '../../types/api.ts';

function cloneDeep<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function decodeBase64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeBytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

export function parseSessionCookie(cookieHeader?: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [rawName, ...rest] = part.trim().split('=');
    if (rawName === SESSION_COOKIE_NAME) {
      const value = rest.join('=').trim();
      return value.length > 0 ? value : null;
    }
  }
  return null;
}

export interface MockStateStore {
  readonly garments: Garment[];
  readonly materials: Material[];
  readonly defaultRegionConfiguration: { color: string; materialId: string };
  usersById: Map<string, MockUserRecord>;
  usersByEmail: Map<string, MockUserRecord>;
  sessions: Map<string, string>;
  activeCookieToken: string | null;
  designs: Map<string, MockDesignRecord>;
  assets: Map<string, MockAssetRecord>;
  aiSessions: Map<string, MockAiSessionRecord>;
  proposals: Map<string, MockProposalRecord>;

  reset(): void;
  nextRequestId(): string;
  nextId(prefix: 'user' | 'design' | 'asset' | 'session' | 'proposal' | 'print' | 'tok'): string;
  getSupportedMaterialIds(): string[];
  getGarmentById(id: string): Garment | undefined;
  resolveAuthenticatedUser(headers: Record<string, string>): User | null;
  setActiveSession(token: string, userId: string): void;
  revokeSession(token: string | null): void;
  isAssetReferenced(assetId: string): boolean;
  getOwnedAssetIds(ownerId: string): Set<string>;
  applyProposalActions(
    record: MockDesignRecord,
    actions: DesignAction[],
  ): ValidationResult<Design>;
  listOwnedDesigns(ownerId: string, limit: number): Design[];
  createOwnedAsset(
    ownerId: string,
    asset: Asset,
    sampleBase64: string,
  ): Asset;
  createProposalRecord(ownerId: string, proposal: Proposal): Proposal;
}

export function createMockState(): MockStateStore {
  let seq = 100;
  let reqSeq = 1;

  const store: MockStateStore = {
    garments: [],
    materials: [],
    defaultRegionConfiguration: { color: '#FFFFFF', materialId: 'material-cotton' },
    usersById: new Map(),
    usersByEmail: new Map(),
    sessions: new Map(),
    activeCookieToken: null,
    designs: new Map(),
    assets: new Map(),
    aiSessions: new Map(),
    proposals: new Map(),

    reset() {
      seq = 100;
      reqSeq = 1;
      (this as { garments: Garment[] }).garments = cloneDeep(catalogFixtures.garments);
      (this as { materials: Material[] }).materials = cloneDeep(catalogFixtures.materials);
      (this as { defaultRegionConfiguration: { color: string; materialId: string } })
        .defaultRegionConfiguration = cloneDeep(catalogFixtures.defaultRegionConfiguration);

      this.usersById.clear();
      this.usersByEmail.clear();
      for (const user of cloneDeep(userFixtures.users)) {
        this.usersById.set(user.id, user);
        this.usersByEmail.set(user.email.toLowerCase(), user);
      }

      this.sessions.clear();
      for (const session of userFixtures.defaultSessions) {
        this.sessions.set(session.token, session.userId);
      }
      this.activeCookieToken = null;

      this.designs.clear();
      for (const record of cloneDeep(designFixtures.designs)) {
        this.designs.set(record.design.id, record);
      }

      this.assets.clear();
      for (const record of cloneDeep(assetFixtures.assets)) {
        this.assets.set(record.asset.id, record);
      }

      this.aiSessions.clear();
      for (const session of cloneDeep(proposalFixtures.sessions)) {
        this.aiSessions.set(session.id, session);
      }

      this.proposals.clear();
      for (const record of cloneDeep(proposalFixtures.proposals)) {
        this.proposals.set(record.proposal.id, record);
      }
    },

    nextRequestId() {
      reqSeq += 1;
      return `mock-req-${String(reqSeq).padStart(4, '0')}`;
    },

    nextId(prefix) {
      seq += 1;
      return `${prefix}-${seq}`;
    },

    getSupportedMaterialIds() {
      return this.materials.map((m) => m.id);
    },

    getGarmentById(id: string) {
      return this.garments.find((g) => g.id === id);
    },

    resolveAuthenticatedUser(headers: Record<string, string>): User | null {
      const headerToken = parseSessionCookie(headers.cookie);
      const token = headerToken ?? this.activeCookieToken;
      if (!token) return null;
      const userId = this.sessions.get(token);
      if (!userId) return null;
      const userRecord = this.usersById.get(userId);
      if (!userRecord) return null;
      return { id: userRecord.id, email: userRecord.email };
    },

    setActiveSession(token: string, userId: string) {
      this.sessions.set(token, userId);
      this.activeCookieToken = token;
    },

    revokeSession(token: string | null) {
      const target = token ?? this.activeCookieToken;
      if (target) {
        this.sessions.delete(target);
      }
      if (!token || token === this.activeCookieToken) {
        this.activeCookieToken = null;
      }
    },

    isAssetReferenced(assetId: string): boolean {
      for (const { design } of this.designs.values()) {
        if (design.configuration.pattern?.assetId === assetId) {
          return true;
        }
        for (const print of design.configuration.prints) {
          if (print.assetId === assetId) {
            return true;
          }
        }
      }
      return false;
    },

    getOwnedAssetIds(ownerId: string): Set<string> {
      const owned = new Set<string>();
      for (const record of this.assets.values()) {
        if (record.ownerId === ownerId) {
          owned.add(record.asset.id);
        }
      }
      return owned;
    },

    applyProposalActions(
      record: MockDesignRecord,
      actions: DesignAction[],
    ): ValidationResult<Design> {
      const draft: Design = cloneDeep(record.design);
      const garment = this.getGarmentById(draft.configuration.garmentId);
      const supportedRegions: readonly GarmentRegionId[] =
        garment?.availableRegions ?? GARMENT_REGIONS;
      const supportedMaterialIds = this.getSupportedMaterialIds();
      const ownedAssetIds = this.getOwnedAssetIds(record.ownerId);

      for (const action of actions) {
        const existingPrintIds = new Set(
          draft.configuration.prints
            .map((p) => p.id)
            .filter((id): id is string => typeof id === 'string'),
        );

        const validated = validateDesignAction(action, {
          supportedRegions,
          supportedMaterialIds,
          existingAssetIds: ownedAssetIds,
          existingPrintIds,
        });
        if (!validated.ok) {
          return validated;
        }

        const act = validated.value;
        switch (act.type) {
          case 'set_color': {
            const current = draft.configuration.regions[act.region] ?? {};
            draft.configuration.regions[act.region] = {
              ...current,
              color: act.color,
            };
            break;
          }
          case 'reset_color': {
            const targets: readonly GarmentRegionId[] =
              act.region === 'all' ? supportedRegions : [act.region];
            for (const region of targets) {
              const current = draft.configuration.regions[region] ?? {};
              draft.configuration.regions[region] = {
                ...current,
                color: this.defaultRegionConfiguration.color,
              };
            }
            break;
          }
          case 'set_material': {
            const current = draft.configuration.regions[act.region] ?? {};
            draft.configuration.regions[act.region] = {
              ...current,
              materialId: act.materialId,
            };
            break;
          }
          case 'reset_material': {
            const targets: readonly GarmentRegionId[] =
              act.region === 'all' ? supportedRegions : [act.region];
            for (const region of targets) {
              const current = draft.configuration.regions[region] ?? {};
              draft.configuration.regions[region] = {
                ...current,
                materialId: this.defaultRegionConfiguration.materialId,
              };
            }
            break;
          }
          case 'add_print': {
            const nextPrint: PrintConfiguration = {
              id: this.nextId('print'),
              assetId: act.assetId,
              position: act.position,
              scale: act.scale ?? 1,
              rotation: act.rotation ?? 0,
              visible: act.visible ?? true,
            };
            draft.configuration.prints.push(nextPrint);
            break;
          }
          case 'replace_print': {
            const target = draft.configuration.prints.find((p) => p.id === act.printId);
            if (target) target.assetId = act.assetId;
            break;
          }
          case 'set_print_position': {
            const target = draft.configuration.prints.find((p) => p.id === act.printId);
            if (target) target.position = act.position;
            break;
          }
          case 'set_print_scale': {
            const target = draft.configuration.prints.find((p) => p.id === act.printId);
            if (target) target.scale = act.scale;
            break;
          }
          case 'set_print_rotation': {
            const target = draft.configuration.prints.find((p) => p.id === act.printId);
            if (target) target.rotation = act.rotation;
            break;
          }
          case 'set_print_visibility': {
            const target = draft.configuration.prints.find((p) => p.id === act.printId);
            if (target) target.visible = act.visible;
            break;
          }
          case 'remove_print': {
            draft.configuration.prints = draft.configuration.prints.filter(
              (p) => p.id !== act.printId,
            );
            break;
          }
          case 'set_pattern': {
            draft.configuration.pattern = {
              assetId: act.assetId,
              repeat: act.repeat ?? { u: 1, v: 1 },
              scale: act.scale ?? 1,
              rotation: act.rotation ?? 0,
            };
            break;
          }
          case 'set_pattern_repeat': {
            if (draft.configuration.pattern) {
              draft.configuration.pattern.repeat = act.repeat;
            }
            break;
          }
          case 'set_pattern_scale': {
            if (draft.configuration.pattern) {
              draft.configuration.pattern.scale = act.scale;
            }
            break;
          }
          case 'set_pattern_rotation': {
            if (draft.configuration.pattern) {
              draft.configuration.pattern.rotation = act.rotation;
            }
            break;
          }
          case 'remove_pattern': {
            draft.configuration.pattern = null;
            break;
          }
          default:
            // PBR / texture / reset actions preserve region schema cleanly in P01 mock core
            break;
        }
      }

      draft.revision += 1;
      record.design = draft;
      return { ok: true, value: cloneDeep(draft) };
    },

    listOwnedDesigns(ownerId: string, limit: number): Design[] {
      const results: Design[] = [];
      for (const record of this.designs.values()) {
        if (record.ownerId === ownerId) {
          results.push(cloneDeep(record.design));
          if (results.length >= limit) break;
        }
      }
      return results;
    },

    createOwnedAsset(ownerId: string, asset: Asset, sampleBase64: string): Asset {
      this.assets.set(asset.id, {
        ownerId,
        asset: cloneDeep(asset),
        sampleBase64,
      });
      return cloneDeep(asset);
    },

    createProposalRecord(ownerId: string, proposal: Proposal): Proposal {
      this.proposals.set(proposal.id, {
        ownerId,
        proposal: cloneDeep(proposal),
      });
      return cloneDeep(proposal);
    },
  };

  store.reset();
  return store;
}
