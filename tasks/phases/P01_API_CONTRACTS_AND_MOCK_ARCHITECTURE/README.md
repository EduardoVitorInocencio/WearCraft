# P01 — API Contracts & Mock Architecture

Status: IN_PROGRESS | Owner: Codex | Milestone: P01 proposed; GitHub milestone not verified

## Phase contract

- Objective: api contracts & mock architecture delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: define versioned design, garment, material and action schemas; complete authentication, asset, ai and error contracts; establish typed client and msw contract architecture; specify indexeddb and mock mode behavior.
- Out of scope: later phases, other garments, and unrelated product features.
- Related specifications: `../../../specs/API_CONTRACT_SPEC.md`, `../../../specs/MOCK_API_SPEC.md`, `../../../specs/DOMAIN_MODEL_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-AUTH-001–002, FR-DESIGN-002, FR-AI-001–003, FR-EXPORT-002–003.
- Prerequisites and phase dependency: P00 review and approval. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Codex.
- Required libraries: OpenAPI 3.1; MSW and IndexedDB are planned frontend dependencies. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for api contracts & mock architecture.
- Technical risk: contract drift.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Validate example payloads and reject unsupported region/action fixtures. Review every operation against use cases and exercise invalid/unauthorized examples. Contract tests compare mock responses with OpenAPI examples and failures. Storage and mode tests cover quota, schema upgrade, production mock rejection.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P01-T001](P01-T001.md) | Define versioned design, garment, material and action schemas | DONE | [P00-T003](../P00_PROJECT_FOUNDATION_AND_SPECIFICATIONS/P00-T003.md) | Codex | [#4](https://github.com/EduardoVitorInocencio/WearCraft/issues/4) |
| [P01-T002](P01-T002.md) | Complete authentication, asset, AI and error contracts | DONE | [P01-T001](P01-T001.md) | Codex | [#5](https://github.com/EduardoVitorInocencio/WearCraft/issues/5) |
| [P01-T003](P01-T003.md) | Establish typed client and MSW contract architecture | DONE | [P01-T002](P01-T002.md) | Codex | [#6](https://github.com/EduardoVitorInocencio/WearCraft/issues/6) |
| [P01-T004](P01-T004.md) | Specify IndexedDB and mock mode behavior | IN_REVIEW | [P01-T003](P01-T003.md) | Codex | [#7](https://github.com/EduardoVitorInocencio/WearCraft/issues/7) |
