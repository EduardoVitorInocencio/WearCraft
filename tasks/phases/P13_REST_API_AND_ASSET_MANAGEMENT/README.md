# P13 — REST API & Asset Management

Status: TODO | Owner: Human developer with Codex | Milestone: P13 proposed; GitHub milestone not verified

## Phase contract

- Objective: rest api & asset management delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: implement catalog and design api use cases; implement filesystem asset adapter; implement asset upload, read and delete api; close contract compatibility gaps.
- Out of scope: later phases, other garments, and unrelated product features.
- Related specifications: `../../../specs/API_CONTRACT_SPEC.md`, `../../../specs/ASSET_STORAGE_SPEC.md`, `../../../specs/BACKEND_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-DESIGN-002, FR-PRINT-001, FR-AUTH-002.
- Prerequisites and phase dependency: P12 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Human developer with Codex.
- Required libraries: FastAPI, SQLAlchemy, Pillow. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for rest api & asset management, including domain/application/infrastructure separation or AI workflow evaluation where relevant.
- Technical risk: file/database consistency.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Contract tests compare FastAPI and MSW, including conflict/foreign ID. Traversal, cleanup and rollback tests pass. Two-user and hostile-upload API tests pass. Mock and real responses match approved contract schemas/statuses.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P13-T001](P13-T001.md) | Implement catalog and design API use cases | TODO | [P12-T004](../P12_DOMAIN_MODELING_AND_PERSISTENCE/P12-T004.md) | Human developer with Codex | [#52](https://github.com/EduardoVitorInocencio/WearCraft/issues/52) |
| [P13-T002](P13-T002.md) | Implement filesystem asset adapter | TODO | [P13-T001](P13-T001.md) | Human developer with Codex | [#53](https://github.com/EduardoVitorInocencio/WearCraft/issues/53) |
| [P13-T003](P13-T003.md) | Implement asset upload, read and delete API | TODO | [P13-T002](P13-T002.md) | Human developer with Codex | [#54](https://github.com/EduardoVitorInocencio/WearCraft/issues/54) |
| [P13-T004](P13-T004.md) | Close contract compatibility gaps | TODO | [P13-T003](P13-T003.md) | Human developer with Codex | [#55](https://github.com/EduardoVitorInocencio/WearCraft/issues/55) |
