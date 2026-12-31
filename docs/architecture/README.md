# Architecture Views

ID: WC-ARCH-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: all MVP FRs | ADRs: ADR-001–ADR-018 | Tasks: P00–P18
Change: initial system views; deployment details are proposed.

## System context and containers

```mermaid
flowchart LR
  User[Creator] --> Browser[React studio]
  Browser --> IDB[(IndexedDB drafts/assets)]
  Browser -->|mock mode| MSW[MSW handlers]
  Browser -->|real mode /api/v1| API[FastAPI modular monolith]
  API --> DB[(SQLite)]
  API --> Files[Local asset store]
  API --> Provider[OpenAI adapter]
```

## Frontend and rendering dependencies

```mermaid
flowchart LR
  UI[Feature UI] --> Actions[Validated design action executor]
  UI --> Services[Typed API and local services]
  Actions --> Store[Serializable Zustand design store]
  Store --> Render[Rendering facade]
  Render --> Registry[Garment registry]
  Render --> Three[Three.js / R3F]
  Services --> IDB[(IndexedDB)]
  Services --> HTTP[HTTP adapter]
```

## Backend architecture and request lifecycle

```mermaid
flowchart LR
  Request[HTTP request] --> Route[FastAPI presentation]
  Route --> Auth[Session and owner validation]
  Auth --> UseCase[Application use case]
  UseCase --> Domain[Domain invariants]
  UseCase --> Ports[Repository and provider ports]
  Ports --> Infra[SQLAlchemy / file / AI adapters]
  Infra --> Response[Typed result and HTTP mapping]
```

## Design and asset lifecycle

```mermaid
flowchart LR
  Edit[Manual or approved AI action] --> Validate[Validate action]
  Validate --> Revision[New design revision]
  Revision --> Local[IndexedDB in mock stage]
  Revision --> Server[Owned API save after integration]
  Upload[Upload or generate image] --> Check[Decode and validate]
  Check --> Asset[Opaque asset ID]
  Asset --> Revision
  Asset --> Export[Permitted ZIP asset]
```

## Authentication and integration

```mermaid
flowchart LR
  Login[Login] --> Session[Verified session]
  Session --> Owner[Owner-scoped use case]
  Owner --> Design[(Owned design)]
  Mock[MSW contract] --> Client[Typed client]
  Real[FastAPI contract] --> Client
  Client --> UI[Same feature UI]
```

AI workflow is in `../../specs/LANGGRAPH_SPEC.md`; domain ER view is in `../../specs/DOMAIN_MODEL_SPEC.md`. These diagrams express intended boundaries, not an implemented runtime. P01 contract and P10–P18 implementation reviews must keep them synchronized.
