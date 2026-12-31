import catalogFixture from './catalog.json' with { type: 'json' };
import usersFixture from './users.json' with { type: 'json' };
import designsFixture from './designs.json' with { type: 'json' };
import assetsFixture from './assets.json' with { type: 'json' };
import proposalsFixture from './proposals.json' with { type: 'json' };
import errorsFixture from './errors.json' with { type: 'json' };

import type {
  AllowedImageMime,
  ApiErrorEnvelope,
  Asset,
  Design,
  Garment,
  Material,
  Proposal,
} from '../../types/api.ts';

export interface MockUserRecord {
  id: string;
  email: string;
  mockPassword: string;
}

export interface MockSessionSeed {
  token: string;
  userId: string;
}

export interface MockDesignRecord {
  ownerId: string;
  design: Design;
}

export interface MockAssetRecord {
  ownerId: string;
  asset: Asset;
  sampleBase64: string;
}

export interface MockAiSessionRecord {
  id: string;
  ownerId: string;
  designId: string;
}

export interface MockProposalRecord {
  ownerId: string;
  proposal: Proposal;
}

export interface MockErrorFixture {
  status: number;
  body: ApiErrorEnvelope;
}

export const catalogFixtures = catalogFixture as {
  garments: Garment[];
  materials: Material[];
  defaultRegionConfiguration: { color: string; materialId: string };
};

export const userFixtures = usersFixture as {
  notice: string;
  users: MockUserRecord[];
  defaultSessions: MockSessionSeed[];
};

export const designFixtures = designsFixture as {
  designs: MockDesignRecord[];
};

export const assetFixtures = assetsFixture as {
  assets: MockAssetRecord[];
};

export const proposalFixtures = proposalsFixture as {
  sessions: MockAiSessionRecord[];
  proposals: MockProposalRecord[];
  defaultGeneratedPrint: {
    mime: AllowedImageMime;
    sizeBytes: number;
    sampleBase64: string;
  };
  defaultGeneratedPattern: {
    mime: AllowedImageMime;
    sizeBytes: number;
    sampleBase64: string;
  };
};

export const errorFixtures = errorsFixture as Record<string, MockErrorFixture>;
