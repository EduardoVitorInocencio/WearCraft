# P12 — Domain Modeling & Persistence

Status: TODO | Owner: Human developer with Codex | Milestone: P12 proposed; GitHub milestone not verified

## Phase contract

- Objective: domain modeling & persistence delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: model garment and material catalog; implement design aggregate and value objects; implement design and asset persistence schema; implement repositories and transaction boundary.
- Out of scope: later phases, other garments, and unrelated product features.
- Related specifications: `../../../specs/DOMAIN_MODEL_SPEC.md`, `../../../specs/DATABASE_SPEC.md`, `../../../specs/BACKEND_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-GARMENT-001, FR-MATERIAL-001–002, FR-DESIGN-002.
- Prerequisites and phase dependency: P11 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Human developer with Codex.
- Required libraries: SQLAlchemy, Alembic, Pydantic, Pytest. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for domain modeling & persistence, including domain/application/infrastructure separation or AI workflow evaluation where relevant.
- Technical risk: aggregate and migration coupling.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Domain tests reject unsupported regions and values. Unit tests cover invalid values, revisions and layer preservation. Migration and constraint tests pass on fresh SQLite. Rollback, concurrency and owner isolation tests pass.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P12-T001](P12-T001.md) | Model garment and material catalog | TODO | [P11-T004](../P11_AUTHENTICATION_AND_USER_MANAGEMENT/P11-T004.md) | Human developer with Codex | [#48](https://github.com/EduardoVitorInocencio/WearCraft/issues/48) |
| [P12-T002](P12-T002.md) | Implement design aggregate and value objects | TODO | [P12-T001](P12-T001.md) | Human developer with Codex | [#49](https://github.com/EduardoVitorInocencio/WearCraft/issues/49) |
| [P12-T003](P12-T003.md) | Implement design and asset persistence schema | TODO | [P12-T002](P12-T002.md) | Human developer with Codex | [#50](https://github.com/EduardoVitorInocencio/WearCraft/issues/50) |
| [P12-T004](P12-T004.md) | Implement repositories and transaction boundary | TODO | [P12-T003](P12-T003.md) | Human developer with Codex | [#51](https://github.com/EduardoVitorInocencio/WearCraft/issues/51) |
