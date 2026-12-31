# Repository Structure and Dependency Rules

Status: IN_REVIEW | Updated: 2026-12-29 | Related: `SPEC.md`, ADR-001, ADR-008, ADR-009

The monorepo has one frontend workspace and one backend workspace. The directories below are scaffolding only; `.gitkeep` tracks empty locations without implying implementation. Feature internals and backend internal layers are created when a task needs them. ADR-009 approves module-first backend organization; concrete module boundaries remain subject to domain evidence.

| Path | Responsibility |
| --- | --- |
| `frontend/public/` | Approved, licensed static model and image assets by type. No reference asset has been imported. |
| `frontend/src/app/` | App composition, routes and providers. |
| `frontend/src/components/ui/`, `layout/`, `shared/` | Business-independent primitives, shell, and cross-feature composites. |
| `frontend/src/features/` | Feature-owned UI, operations, hooks, types and services. Create feature folders on demand. |
| `frontend/src/rendering/` | Scene, model registry, material/texture/decal, lighting and camera implementation. |
| `frontend/src/services/`, `store/`, `mocks/` | Typed external/local clients, serializable editor state, MSW handlers and fixtures. |
| `frontend/src/i18n/`, `styles/`, `config/` | English/Portuguese translations, token mappings and environment choices. |
| `frontend/tests/` | Unit, integration and browser end-to-end tests. |
| `backend/src/wearcraft/modules/` | Candidate identity, catalog, designs, assets, AI and export modules. Each gains internal layers only as justified. |
| `backend/src/wearcraft/shared/` | Small cross-module utilities; no business dumping ground. |
| `backend/migrations/`, `tests/` | Alembic migrations and unit/integration/contract/E2E tests. |
| `contracts/` | OpenAPI source plus future schemas and examples used by mocks and backend. |
| `design/` | Figma audit references and approved token exports; no copied protected assets. |
| `specs/`, `tasks/`, `docs/` | Requirements, work tracking, architecture/ADRs, and guides. |
| `scripts/`, `.github/` | Repository checks and CI/templates; no CI workflow is implemented yet. |

```mermaid
flowchart LR
  Feature[Frontend feature] --> UI[Shared UI]
  Feature --> Action[Validated design actions]
  Feature --> Service[Typed services]
  Action --> Store[Serializable editor store]
  Store --> Renderer[Rendering facade]
  Service --> Contract[OpenAPI contract]
  Contract --> API[FastAPI presentation]
  API --> Application[Application use case]
  Application --> Domain[Domain rules]
  Infrastructure[Infrastructure adapters] --> Application
```

Allowed direction: feature UI may use shared UI and public service/action interfaces; shared UI cannot import feature business logic. Rendering cannot import feature components. Backend domain imports no frameworks; application depends on domain and ports; infrastructure implements ports; presentation invokes application. Cross-module backend calls go through application interfaces, not direct table access. API contracts live in `contracts/`, not duplicated in UI components. Tests sit beside future modules when local clarity helps or in the workspace test trees by level. No global `backend/src/wearcraft/domain/`, `application/`, `infrastructure/`, `presentation/` tree is created alongside `modules/` because that would establish two competing layouts.
