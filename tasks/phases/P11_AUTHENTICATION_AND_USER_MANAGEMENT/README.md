# P11 — Authentication & User Management

Status: TODO | Owner: Human developer with Codex | Milestone: P11 proposed; GitHub milestone not verified

## Phase contract

- Objective: authentication & user management delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: approve authentication adr and identity model; implement user persistence and registration; implement login, logout and current user; enforce authenticated ownership foundation.
- Out of scope: later phases, other garments, and unrelated product features.
- Related specifications: `../../../specs/AUTHENTICATION_SPEC.md`, `../../../specs/SECURITY_SPEC.md`, `../../../specs/DATABASE_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-AUTH-001–002.
- Prerequisites and phase dependency: P10 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Human developer with Codex.
- Required libraries: FastAPI, Pydantic, SQLAlchemy, Alembic; password hash library after ADR. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for authentication & user management, including domain/application/infrastructure separation or AI workflow evaluation where relevant.
- Technical risk: session and CSRF design pending.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Human-approved ADR and unit tests for identity values. Repository/API tests cover duplicate and invalid registration. Integration tests cover valid/invalid/expired/revoked sessions. Two-user tests deny access to foreign resources.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P11-T001](P11-T001.md) | Approve authentication ADR and identity model | BLOCKED | [P10-T004](../P10_BACKEND_FOUNDATION/P10-T004.md) | Human developer with Codex | [#44](https://github.com/EduardoVitorInocencio/WearCraft/issues/44) |
| [P11-T002](P11-T002.md) | Implement user persistence and registration | TODO | [P11-T001](P11-T001.md) | Human developer with Codex | [#45](https://github.com/EduardoVitorInocencio/WearCraft/issues/45) |
| [P11-T003](P11-T003.md) | Implement login, logout and current user | TODO | [P11-T002](P11-T002.md) | Human developer with Codex | [#46](https://github.com/EduardoVitorInocencio/WearCraft/issues/46) |
| [P11-T004](P11-T004.md) | Enforce authenticated ownership foundation | TODO | [P11-T003](P11-T003.md) | Human developer with Codex | [#47](https://github.com/EduardoVitorInocencio/WearCraft/issues/47) |
