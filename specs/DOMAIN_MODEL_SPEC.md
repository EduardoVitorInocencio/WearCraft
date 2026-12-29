# Domain Model

ID: WC-DOM-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: FR-GARMENT-001, FR-DESIGN-002, FR-AI-002, FR-AUTH-002 | ADRs: ADR-009 | Tasks: P12–P15
Change: initial aggregate and invariant model.

`User` owns `Design`, `Asset`, and AI conversations. `Design` is the main aggregate root: ID, owner ID after integration, garment catalog ID, schema version, revision, region color/material configuration, pattern, localized prints, thumbnail, timestamps. Prints and pattern configurations are design-owned value objects referencing existing assets, not separate aggregates unless lifecycle evidence requires it. `Garment` and `Material` are catalog entities with stable IDs and capabilities. `Asset` has ownership, source, MIME, size, storage key, lifecycle and reference count/policy. `AIConversation` and `DesignProposal` track prompt, bounded history, proposed actions, base revision, status, and expiration. `ExportRequest` is a transient application command unless asynchronous jobs later justify persistence.

Candidate value objects: `DesignId`, `UserId`, `AssetId`, `GarmentRegionId`, `Color`, `MaterialProperties`, `TextureTransform`, `PrintTransform`, `ExportFormat`. Domain invariants: valid color syntax, bounded numeric properties, supported region, available material, valid asset reference, no foreign-owned asset, and no application of stale/unapproved proposal. Aggregate writes increment revision. Designs cannot expose another owner's data. A rejected proposal does not mutate design.

Repositories exist for aggregates with persistence complexity: User, Design, Asset, and AI conversation/proposal. Catalog may be static data initially. Domain services are reserved for validation spanning independent aggregates; avoid generic repository hierarchies. Domain exceptions include invalid value, unsupported region, missing reference, revision conflict, and ownership violation. Application maps them to safe HTTP errors.

```mermaid
erDiagram
  USER ||--o{ DESIGN : owns
  USER ||--o{ ASSET : owns
  USER ||--o{ AI_CONVERSATION : starts
  GARMENT ||--o{ DESIGN : selected_for
  DESIGN ||--o{ DESIGN_ASSET : references
  ASSET ||--o{ DESIGN_ASSET : used_by
  AI_CONVERSATION ||--o{ DESIGN_PROPOSAL : creates
  DESIGN ||--o{ DESIGN_PROPOSAL : targets
```

Example serialized design (illustrative; canonical schema is the OpenAPI/JSON schema): `{"schemaVersion":"1.0","garmentId":"tshirt-basic","revision":2,"regions":{"body":{"color":"#B96C52","materialId":"cotton"}},"pattern":null,"prints":[]}`. Renderer objects and credentials are excluded.
