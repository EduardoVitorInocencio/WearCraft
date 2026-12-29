# P16 — Generative Image Engine

Status: TODO | Owner: Human developer with Codex | Milestone: P16 proposed; GitHub milestone not verified

## Phase contract

- Objective: generative image engine delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: define image provider and validation pipeline; implement localized print generation; implement repeating pattern generation; integrate generation status and graph flow.
- Out of scope: later phases, other garments, and unrelated product features.
- Related specifications: `../../../specs/IMAGE_GENERATION_SPEC.md`, `../../../specs/ASSET_STORAGE_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-AI-003, FR-PRINT-001, FR-PATTERN-001.
- Prerequisites and phase dependency: P15 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Human developer with Codex.
- Required libraries: OpenAI SDK, Pillow, Pytest. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for generative image engine, including domain/application/infrastructure separation or AI workflow evaluation where relevant.
- Technical risk: latency, cost and UV seams.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Fake/invalid-image tests cover cleanup and safe errors. Mock provider test verifies print preview and noncommitting proposal. Pattern test covers repeat settings and seam warning. Graph and asset lifecycle tests cover failure, rejection and cleanup.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P16-T001](P16-T001.md) | Define image provider and validation pipeline | TODO | [P15-T004](../P15_LANGGRAPH_ORCHESTRATION/P15-T004.md) | Human developer with Codex | [#64](https://github.com/EduardoVitorInocencio/WearCraft/issues/64) |
| [P16-T002](P16-T002.md) | Implement localized print generation | TODO | [P16-T001](P16-T001.md) | Human developer with Codex | [#65](https://github.com/EduardoVitorInocencio/WearCraft/issues/65) |
| [P16-T003](P16-T003.md) | Implement repeating pattern generation | TODO | [P16-T002](P16-T002.md) | Human developer with Codex | [#66](https://github.com/EduardoVitorInocencio/WearCraft/issues/66) |
| [P16-T004](P16-T004.md) | Integrate generation status and graph flow | TODO | [P16-T003](P16-T003.md) | Human developer with Codex | [#67](https://github.com/EduardoVitorInocencio/WearCraft/issues/67) |
