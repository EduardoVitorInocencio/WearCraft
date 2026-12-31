# P17 — Frontend & Backend Integration

Status: TODO | Owner: Antigravity and Human developer with Codex | Milestone: P17 proposed; GitHub milestone not verified

## Phase contract

- Objective: frontend & backend integration delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: enable explicit real api mode and authentication; integrate catalog, designs and assets; integrate ai proposal and image services; import local drafts and run contract e2e.
- Out of scope: later phases, other garments, and unrelated product features.
- Related specifications: `../../../specs/API_CONTRACT_SPEC.md`, `../../../specs/FRONTEND_SPEC.md`, `../../../specs/DATABASE_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-AUTH-001–002, FR-DESIGN-002, FR-AI-001–003.
- Prerequisites and phase dependency: P16 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Antigravity and Human developer with Codex.
- Required libraries: Existing frontend/backend stack. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for frontend & backend integration, including domain/application/infrastructure separation or AI workflow evaluation where relevant.
- Technical risk: mock/real schema drift.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Real-mode login/logout tests pass; production rejects mock mode. Mock and real critical journeys use same UI. Integration tests cover stale proposal and generation failure. End-to-end two-user and local-import tests pass.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P17-T001](P17-T001.md) | Enable explicit real API mode and authentication | TODO | [P16-T004](../P16_GENERATIVE_IMAGE_ENGINE/P16-T004.md) | Antigravity and Human developer with Codex | [#68](https://github.com/EduardoVitorInocencio/WearCraft/issues/68) |
| [P17-T002](P17-T002.md) | Integrate catalog, designs and assets | TODO | [P17-T001](P17-T001.md) | Antigravity and Human developer with Codex | [#69](https://github.com/EduardoVitorInocencio/WearCraft/issues/69) |
| [P17-T003](P17-T003.md) | Integrate AI proposal and image services | TODO | [P17-T002](P17-T002.md) | Antigravity and Human developer with Codex | [#70](https://github.com/EduardoVitorInocencio/WearCraft/issues/70) |
| [P17-T004](P17-T004.md) | Import local drafts and run contract E2E | BLOCKED | [P17-T003](P17-T003.md) | Antigravity and Human developer with Codex | [#71](https://github.com/EduardoVitorInocencio/WearCraft/issues/71) |
