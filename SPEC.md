# WearCraft — Project Specification

**Specification ID:** WC-SPEC-001
**Version:** 0.2.8
**Status:** APPROVED — specification baseline (P00, P01, P02, and P03-T001–P03-T002 DONE; P03-T003 IN_REVIEW)
**Last updated:** 2026-12-31
**Product:** WearCraft — *Imagine. Design. Wear.*
**Purpose:** Canonical entry point for the project's scope, delivery sequence, architecture constraints, and future detailed specifications.

## 1. Product and intended outcome

WearCraft is a responsive, AI-powered 3D apparel customization studio. A user can edit a predefined T-shirt directly or request changes in natural language, preview the result, and save or export the design. The product is also a software and AI engineering learning project and a professional portfolio application. Favor a maintainable, understandable implementation over speculative scale.

The MVP must work on desktop, tablet, and mobile browsers and provide Portuguese (`pt-BR`) and English (`en`) interfaces. The interface should allow people without fashion design or 3D modeling experience to complete the core workflow.

## 2. Sources and authority

- [Official WearCraft repository](https://github.com/EduardoVitorInocencio/WearCraft): implementation and documentation home. P00 specifications, P01 API/mock contracts, and P02 frontend workspace/toolchain setup (`P02-T001`–`P02-T004`) are DONE, while `backend/` remains scaffolded until after P09.
- [Official WearCraft Figma](https://www.figma.com/design/sVORBVqngWbcoMSmAMQgQO/WearCraft?node-id=0-1): primary authority for approved visual design and interactions. Read-only inspection found UX flows, low-fidelity wireframes, design foundations, canonical components, medium-fidelity desktop/mobile/tablet screens, a developer handoff, and an explicitly named prototype archive. See `specs/UX_SPEC.md` and `specs/DESIGN_SYSTEM_SPEC.md` for the inspected inventory and remaining visual checks.
- [Technical reference repository](https://github.com/EduardoVitorInocencio/project_threejs_ai), [tutorial](https://www.youtube.com/watch?v=ZqEa8fTxypQ), and [T-shirt model reference](https://sketchfab.com/3d-models/tshirt-5a21282b2e454d1696547148f617d3d0): references only. The GitHub connector verified the reference repository's README and its stated React/Three.js stack; source code, assets, licenses, and suitability for WearCraft remain unverified. Do not copy source code or assets without a license and compatibility review.
- The user-provided WearCraft project briefing is the source for this initial specification. Any conflict discovered during reference inspection must be recorded and resolved explicitly.

The detailed specifications listed in Section 10 will own their subject matter once created. This file remains the entry point and records approved scope and cross-cutting constraints. Architecture Decision Records (ADRs) record decisions and tradeoffs; API contracts define machine-readable integration behavior. Proposed details are not approved merely because they appear here.

## 3. MVP boundaries

### In scope

| Area | MVP capability |
| --- | --- |
| Studio | Load one predefined T-shirt; rotate, zoom, reset camera, switch front/back, select lighting presets, and see edits immediately. Provide loading, missing asset, unsupported WebGL, and rendering error states. |
| Manual editing | Preset and custom HEX/RGB colors by supported garment region; predefined cotton, ribbed knit, and piqué materials; valid PBR controls; uploaded images; localized front/back prints; full-surface patterns and transforms. |
| AI editing | Contextual text conversation; valid structured design actions; predefined material selection; generated print and pattern images; preview and explicit user confirmation before changes are committed. |
| Design lifecycle | Create, save, rename, update, duplicate, delete, and reopen designs; preview thumbnail; undo/redo; anonymous local persistence during frontend development and authenticated ownership after backend integration. |
| Export | PNG preview, versioned JSON configuration, and ZIP containing a manifest, configuration, and permitted assets required to reconstruct the design. |
| Account | Backend registration, login, logout, current-user retrieval, protected design resources, and ownership checks. Frontend stage uses clearly labeled mock authentication. |
| Experience | Light and dark themes; `pt-BR` and `en`; responsive, accessible editor targeting WCAG 2.2 AA. |

The physical material, surface pattern, and localized print are different design concepts and must remain independently editable. Garment region identifiers such as `body`, `collar`, and `sleeves` are stable business identifiers mapped to model-specific meshes or material slots. If an asset lacks a region, the editor must explain or disable that control rather than silently edit another region.

### Out of scope for the MVP

Other garment implementations, user-uploaded 3D models, generated 3D geometry, physical fabric simulation, virtual try-on, e-commerce, marketplace features, collaborative editing, manufacturing-ready specifications, voice control, complete AI-generated PBR texture sets, simultaneous AI providers, cloud asset storage, microservices, and Kubernetes. Future garment types may be represented in architecture but must not appear as usable editor options before their assets and behavior exist.

## 4. Delivery strategy and gates

1. **P00 — Foundation (DONE):** Inspected references, approved specifications, ADRs, agent guidance, roadmap, tasks, and traceability (`P00-T001`–`P00-T004` DONE).
2. **P01 — Contracts and mocks (DONE):** Versioned OpenAPI 3.1 contract, JSON Schemas, canonical valid/invalid/error examples, strict TypeScript API types, typed client, MSW route handlers, IndexedDB v2 schema/storage, and production fail-closed API mode guard (`P01-T001`–`P01-T004` DONE).
3. **P02–P09 — Frontend (P02 DONE; P03 IN_PROGRESS — P03-T001–P03-T002 DONE, P03-T003 IN_REVIEW):** Build and validate the complete frontend with functional 3D rendering, IndexedDB persistence, simulated authentication and AI proposals, and local export. It must run without Python services. **P09 is a formal approval gate** before backend implementation.
4. **P10–P13 — Backend:** Implement a FastAPI modular monolith against the established contracts, including identity, persistence, assets, and design ownership.
5. **P14–P16 — AI engineering:** Implement validated design interpretation, bounded conversation context, LangGraph orchestration where useful, and print/pattern generation.
6. **P17–P18 — Integration and release quality:** Switch API mode explicitly from mock to real, retain mock-powered tests, validate end-to-end journeys, and prepare Docker Compose and deployment documentation.

This specification assignment authorizes documentation and planning only. It does not authorize product implementation, dependency installation, remote branches, GitHub issues, or advancement beyond P00.

## 5. Architecture baseline

### Frontend

- Use React, TypeScript, Vite, Tailwind CSS, Radix primitives, custom reusable components, Three.js, React Three Fiber, React Three Drei, Zustand, MSW, and IndexedDB. Evaluate supporting libraries only when they have a defined responsibility.
- Organize by feature, with separate application configuration, shared UI, domain-oriented editor operations, rendering, HTTP services, mock handlers and JSON fixtures, internationalization, and tests. UI components must not call AI providers directly or embed mock datasets.
- A central validated **design action executor** applies both manual and AI operations. Keep serializable design state separate from transient UI state, remote server state, and mutable Three.js objects. Undo/redo records design actions or snapshots with documented boundaries.
- Select mock or real API mode explicitly. Production must never silently fall back to mock data or mock authentication.
- The Figma design governs layout. The expected editor includes a floating header and tool dock, persistent quick color palette, main 3D viewport, contextual inspector, camera and history controls, Save, and a bottom AI trigger. Mobile uses contextual overlays or bottom sheets, safe-area spacing, touch targets, and an editor back arrow. The exact layout and color tokens remain subject to Figma verification. Pin the Tailwind major version before final token mapping.

### Rendering and assets

- Isolate scene setup, camera, lighting, GLB loading, region resolution, PBR settings, UV/pattern mapping, decal placement, screenshot capture, and resource disposal from the React UI.
- Define a garment registry so `tshirt` can map business regions to its asset's mesh names or material slots. Only the T-shirt is active in the MVP.
- Require documented UVs, scale, orientation, region support, texture behavior, file size, and license for the selected GLB. Do not assume the linked model is usable.
- Keep local binary assets in IndexedDB during the mock frontend stage. The backend MVP stores uploaded/generated files in a controlled local filesystem and metadata in SQLite. Validate file type and size, ownership, paths, references, and deletion behavior. A storage abstraction may support cloud storage later.

### Backend and domain

- Use Python, uv, FastAPI, Pydantic and Pydantic Settings, SQLAlchemy, Alembic, SQLite, Ruff, Mypy, and Pytest in a **modular monolith**. PostgreSQL is a future migration path, not an MVP deployment requirement.
- Start with Identity, Catalog, Design, Asset, AI Assistant, and Export as candidate modules; consolidate boundaries that add no meaningful domain behavior.
- Domain rules must not depend on FastAPI, SQLAlchemy, LangChain, or LangGraph. Application use cases depend on domain concepts and ports; infrastructure implements ports; presentation maps HTTP to use cases.
- Model User, Garment, Material, Design, Asset, DesignAction, AI session/proposal, and export concepts only to the extent required by actual invariants. Enforce valid colors and material ranges, supported regions, existing asset references, owner access, and validated AI actions.

### AI

- OpenAI is the initial provider behind an adapter; provider credentials remain server-side. Additional providers are future work.
- Interpret a user request together with current design, supported regions, available materials, allowed actions, and bounded conversation history. Produce structured, validated actions. The model cannot execute arbitrary code or manipulate Three.js objects.
- The AI flow is **request → context → interpretation → validation → optional image generation → preview proposal → user confirmation or rejection → apply approved actions**. A rejected proposal never changes the committed design. Define how proposals become stale after manual edits.
- Use LangChain and LangGraph for orchestration only where they add value. Deterministic domain operations remain ordinary code. Standard tests must mock paid provider calls.

## 6. Contract and data principles

- Version HTTP routes under `/api/v1` and create `contracts/openapi.yaml` before frontend implementation. Candidate resources: health; registration/session/current user; garments and materials; designs; assets; AI sessions, messages, proposals and confirmation; generated prints/patterns; exports where server execution is necessary. The exact endpoint set and payloads are pending contract design.
- Define request and response schemas, status and error formats, authentication, pagination where needed, examples, validation constraints, and contract versioning. Generate or validate TypeScript and Python representations against the same source.
- MSW handlers must conform to the API contract and cover success, validation errors, unauthorized and missing resources, server errors, network latency, and AI/image generation failures. IndexedDB is the local source for anonymous design configurations and binary assets; a later migration or import policy for anonymous designs must be specified.
- Version saved/exported design schemas and ZIP manifests. JSON describes design configuration rather than renderer objects; ZIP includes only permitted assets. Never export credentials or secrets.
- Treat AI output as untrusted input. Allowlist actions, validate target regions, values, and asset references, and require explicit confirmation before applying a proposal.

## 7. Quality and security gates

- Target WCAG 2.2 AA, keyboard and screen reader access, visible focus, sufficient contrast, reduced motion, labeled dialogs and controls, and alternatives to gesture-only operations.
- Define measurable nonfunctional targets after a baseline, including responsive layout, rendering and asset performance, API latency, AI latency and cost, reliability, browser support, and observability. Record measurement method and milestone in `specs/NON_FUNCTIONAL_REQUIREMENTS.md`; do not invent numerical targets now.
- Test domain actions and undo/redo, components, MSW contracts, IndexedDB persistence, authentication and ownership, asset validation, API behavior, AI proposal validation, and export reconstruction. Use browser-based WebGL smoke tests for the real renderer and Playwright for critical journeys. Mock external AI in normal CI.
- Never put API keys in browser bundles or Git. Validate uploads and paths; protect passwords and sessions; authorize each owned resource; use safe error responses, bounded AI actions, and appropriate rate limits.
- A task is ready when its requirements, dependencies, reference assets, owner, and acceptance criteria are clear. It is done only after implementation and tests pass, documentation and traceability are current, and the human developer validates and approves completion. Agents do not automatically advance to the next task.

## 8. Ownership and workflow

Codex owns specifications, architecture, contracts, task planning, backend/AI assistance, and technical review. Antigravity owns frontend implementation, design system, 3D rendering, mocks, and frontend tests against the approved design. The human developer owns product and architecture decisions, task validation, backend learning and development, and approval of completion and publication.

Use permanent `main` and `dev` branches. Create one `feature/<phase-id>-<phase-name>` branch from `dev` per authorized phase; reserve `release/*` and `hotfix/*` for their respective needs. Keep task IDs such as `P04-T003` and GitHub Issue references in small, meaningful English Conventional Commits, with at least five commits planned per task. Never create empty commits to meet this minimum. Do not push commits, publish branches, or close tasks without the required human authorization or validation.

## 9. Roadmap index

| Phase | Focus | Dependency / exit gate |
| --- | --- | --- |
| P00 | Project foundation and specifications | Review foundation before P01 |
| P01 | API contracts and frontend mock architecture | Contract approved for frontend work |
| P02 | Frontend setup and dependencies | P01 contracts accepted |
| P03 | Design system and Component Playground | P02 setup; Figma inspection and token decisions |
| P04 | Reusable UI and domain components | P03 primitives and playground |
| P05 | Application shell and screen composition | P04 components; static garment placeholder allowed |
| P06 | 3D rendering engine | P05 shell; licensed, prepared T-shirt asset |
| P07 | Garment customization engine and design actions | P06 interactive T-shirt; manual operations before AI availability |
| P08 | Mock AI assistant, design persistence and export | P07 validated actions and capability gates |
| P09 | Frontend integration and quality | Complete mocked frontend; formal frontend approval gate |
| P10 | Backend foundation | P09 approved |
| P11 | Authentication and user management | P10 |
| P12 | Domain modeling and persistence | P10–P11 as needed |
| P13 | REST API and asset management | P11–P12 |
| P14 | AI design interpreter | Backend contract and action model |
| P15 | LangGraph orchestration | P14 |
| P16 | Generative image engine | Asset lifecycle and AI contracts |
| P17 | Frontend/backend integration | P13–P16 as relevant |
| P18 | End-to-end quality, Docker, deployment | P17 |

The P02–P09 order and P07-A–P07-G milestones follow the approved `tasks/ROADMAP.md`; task-level dependencies are defined in the phase documents. No phase is marked complete by this file.

## 10. Detailed specification index

The following documents divide the implementation detail by subject. The root specification controls scope and sequencing; detailed documents control their respective contracts and acceptance criteria.

| Document | Subject |
| --- | --- |
| `specs/PRODUCT_REQUIREMENTS.md` | Product goals, users, journeys, scope and success criteria |
| `specs/FUNCTIONAL_REQUIREMENTS.md` | Uniquely identified functional requirements and acceptance criteria |
| `specs/NON_FUNCTIONAL_REQUIREMENTS.md` | Measurable quality attributes and validation methods |
| `specs/UX_SPEC.md` | Figma inventory, journeys, states and responsive interactions |
| `specs/FRONTEND_SPEC.md` | Feature modules, state, mocks, persistence and localization |
| `specs/MOCK_API_SPEC.md` | MSW handlers, fixtures and mode selection |
| `specs/DESIGN_SYSTEM_SPEC.md` | Figma audit, tokens, themes, responsive behavior and accessibility |
| `specs/RENDERING_ENGINE_SPEC.md` | Scene, model registry, materials, decals, UVs and disposal |
| `specs/BACKEND_SPEC.md` | Module boundaries, layers, persistence and use cases |
| `specs/DOMAIN_MODEL_SPEC.md` | Entities, value objects, invariants and ownership |
| `specs/DESIGN_PATTERNS_SPEC.md` | Pattern selection and tradeoffs |
| `specs/DATABASE_SPEC.md` | Relational schema, migrations and transactions |
| `specs/API_CONTRACT_SPEC.md` | HTTP conventions, schemas, errors and versioning |
| `specs/AI_ENGINE_SPEC.md` | Interpreter, action schema, proposal lifecycle and evaluations |
| `specs/AI_CAPABILITIES_SPEC.md` | Manual operation prerequisites, action registry, AI availability and confirmation boundaries |
| `specs/LANGGRAPH_SPEC.md` | Graph state, nodes, transitions and approval |
| `specs/IMAGE_GENERATION_SPEC.md` | Print and pattern generation workflows |
| `specs/ASSET_STORAGE_SPEC.md` | Uploads, filesystem storage, lifecycle and validation |
| `specs/AUTHENTICATION_SPEC.md` | Session design, password handling and authorization |
| `specs/EXPORT_SPEC.md` | PNG, JSON and ZIP schemas and reconstruction |
| `specs/TESTING_SPEC.md` | Test levels, critical journeys and CI gates |
| `specs/SECURITY_SPEC.md` | Threats, controls and validation |
| `specs/DEPLOYMENT_SPEC.md` | Local Docker Compose and later deployment approach |
| `specs/TRACEABILITY_MATRIX.md` | Requirement-to-phase, task and test mapping |

Related P00 artifacts are indexed from `docs/architecture/README.md`, `docs/adr/README.md`, `tasks/ROADMAP.md`, and `contracts/openapi.yaml`. Agent guidance is in root and scoped `AGENTS.md` plus `GEMINI.md`.

## 11. Decisions and open dependencies

| Topic | Current position | Next validation |
| --- | --- | --- |
| MVP and sequencing | Approved specification baseline; frontend and mocks precede backend | P00-T002 decisions and the later P09 gate |
| UI design | Official Figma is authoritative; listed colors and fonts are provisional | Inspect approved frames, variables, interactions, and mobile states |
| T-shirt asset | The user provided and authorized `t_shirt.glb`; structural findings are in `design/references/T_SHIRT_MODEL.md` | P06-T001 validates rendered regions, UV suitability, anchors, scale and mobile performance before import |
| Auth mechanism | ADR-012 approves an opaque server-side session in a secure HttpOnly cookie with CSRF protection | Confirm same-site deployment, cookie and CSRF details during API threat review |
| Backend module layout | ADR-008/009 approve a modular monolith with vertical domain modules | Validate concrete module boundaries during backend implementation |
| Tailwind version and supporting libraries | Human-approved pin: **Tailwind CSS v4** (`@tailwindcss/vite`) with `npm`; P02 adopted `radix-ui`, `i18next`/`react-i18next`, ESLint v9, Prettier v3, Vitest v3, and React Testing Library | Map Figma tokens to Tailwind v4 `@theme` in P03-T001 |
| API and schemas | P01 OpenAPI 3.1, JSON Schemas, examples, typed client, MSW handlers, and IndexedDB v2 contracts completed and approved | Verify parity against real backend in P13/P17 |
| Anonymous-to-account designs | Local drafts required; migration behavior undecided | Design lifecycle and integration specification |
| Performance and size budgets | Baseline measurements required | Establish targets during frontend and backend validation |
| Reference reuse | Technical references only | Inspect content and licenses before any reuse proposal |

## 12. Immediate next step

Phase **P02** (`P02-T001`–`P02-T004`) is DONE. After authorized push/merge of P02, start **P03 — Design System & Component Playground** (`P03-T001`: Figma audit and Tailwind CSS v4 design token mapping) on `feature/p03-design-system-and-component-playground`. No task advances to DONE without human approval.

## 13. Specification governance

Each supporting specification records an ID, version, status, update date, related requirements, ADRs, tasks, and a change note. Allowed statuses are DRAFT, PROPOSED, IN_REVIEW, APPROVED, and DEPRECATED. Approval is a human decision. Changes to requirements require an impact review of API contracts, diagrams, tasks, tests, and traceability. Changes to accepted architecture require an ADR amendment or replacement. This version adds inspected Figma inventory and expands the supporting specification package; earlier MVP scope remains intact.
