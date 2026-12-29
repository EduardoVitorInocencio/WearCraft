# P15 — LangGraph Orchestration

Status: TODO | Owner: Human developer with Codex | Milestone: P15 proposed; GitHub milestone not verified

## Phase contract

- Objective: langgraph orchestration delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: define graph state and conditional routes; build proposal preparation and persistence; implement human confirmation and rejection; integrate conversation lifecycle and evaluations.
- Out of scope: later phases, other garments, and unrelated product features.
- Related specifications: `../../../specs/LANGGRAPH_SPEC.md`, `../../../specs/AI_ENGINE_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-AI-001–002.
- Prerequisites and phase dependency: P14 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Human developer with Codex.
- Required libraries: LangGraph, LangChain, Pytest. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for langgraph orchestration, including domain/application/infrastructure separation or AI workflow evaluation where relevant.
- Technical risk: workflow complexity and stale proposals.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Node/edge tests cover valid, invalid and transient failure paths. Tests prove proposal creation is noncommitting. Replay, stale, reject and approved history tests pass. End-to-end graph tests cover errors, retry ceiling and completion.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P15-T001](P15-T001.md) | Define graph state and conditional routes | TODO | [P14-T004](../P14_LANGCHAIN_AND_AI_DESIGN_INTERPRETER/P14-T004.md) | Human developer with Codex | [#60](https://github.com/EduardoVitorInocencio/WearCraft/issues/60) |
| [P15-T002](P15-T002.md) | Build proposal preparation and persistence | TODO | [P15-T001](P15-T001.md) | Human developer with Codex | [#61](https://github.com/EduardoVitorInocencio/WearCraft/issues/61) |
| [P15-T003](P15-T003.md) | Implement human confirmation and rejection | TODO | [P15-T002](P15-T002.md) | Human developer with Codex | [#62](https://github.com/EduardoVitorInocencio/WearCraft/issues/62) |
| [P15-T004](P15-T004.md) | Integrate conversation lifecycle and evaluations | TODO | [P15-T003](P15-T003.md) | Human developer with Codex | [#63](https://github.com/EduardoVitorInocencio/WearCraft/issues/63) |
