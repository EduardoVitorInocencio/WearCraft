# P07 — AI Assistant Mock

Status: TODO | Owner: Antigravity | Milestone: P07 proposed; GitHub milestone not verified

## Phase contract

- Objective: ai assistant mock delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: build conversational assistant ui; simulate structured interpretation and image generation; implement proposal preview and approval; persist bounded conversation and stale handling.
- Out of scope: later phases, other garments, and unrelated product features.
- Related specifications: `../../../specs/AI_ENGINE_SPEC.md`, `../../../specs/MOCK_API_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-AI-001–003.
- Prerequisites and phase dependency: P06 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Antigravity.
- Required libraries: MSW, Zustand, IndexedDB. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for ai assistant mock.
- Technical risk: proposal state drift.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Component tests cover open, send, empty and failure states. Contract tests reject malformed actions and cover generation delay. Tests prove rejection changes nothing and confirmation creates history. Reload and stale-revision tests preserve committed design.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P07-T001](P07-T001.md) | Build conversational assistant UI | TODO | [P06-T004](../P06_PRINT_AND_PATTERN_CUSTOMIZATION/P06-T004.md) | Antigravity | [#28](https://github.com/EduardoVitorInocencio/WearCraft/issues/28) |
| [P07-T002](P07-T002.md) | Simulate structured interpretation and image generation | TODO | [P07-T001](P07-T001.md) | Antigravity | [#29](https://github.com/EduardoVitorInocencio/WearCraft/issues/29) |
| [P07-T003](P07-T003.md) | Implement proposal preview and approval | TODO | [P07-T002](P07-T002.md) | Antigravity | [#30](https://github.com/EduardoVitorInocencio/WearCraft/issues/30) |
| [P07-T004](P07-T004.md) | Persist bounded conversation and stale handling | TODO | [P07-T003](P07-T003.md) | Antigravity | [#31](https://github.com/EduardoVitorInocencio/WearCraft/issues/31) |
