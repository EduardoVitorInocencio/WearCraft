# P08 — Mock AI Assistant, Design Persistence & Export

Status: TODO | Owner: Antigravity | Milestone: P08 proposed; GitHub milestone not verified

## Phase contract

- Objective: mock ai assistant, design persistence & export delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: build conversational assistant UI (drawer, prompt input, suggestions); implement mock AI service with structured mock responses; integrate capability registry and propose validated design actions; implement proposal preview, user confirmation, rejection, and stale handling; implement action execution via the centralized design action executor; implement local design repository; build My Designs gallery; implement PNG, JSON, and ZIP export with manifest.
- Out of scope: real AI provider calls (backend P14–P16), generative image backend (P16), authenticated ownership (backend P11–P13).
- Related specifications: `../../../specs/AI_ENGINE_SPEC.md`, `../../../specs/MOCK_API_SPEC.md`, `../../../specs/AI_CAPABILITIES_SPEC.md`, `../../../specs/EXPORT_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-AI-001–003, FR-DESIGN-002, FR-EXPORT-001–003.
- Prerequisites and phase dependency: P07 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Antigravity.
- Required libraries: MSW, Zustand, IndexedDB; ZIP library only after evaluation. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for mock ai assistant, design persistence & export.
- Technical risk: proposal state drift, storage quota, stale proposal handling after manual edits.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Component tests cover open, send, empty and failure states. Contract tests reject malformed actions and cover generation delay. Tests prove rejection changes nothing and confirmation creates history. Reload and stale-revision tests preserve committed design. Lifecycle tests prove duplicate IDs, reopen fidelity and safe failures. PNG matches view; JSON round-trip passes.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P08-T001](P08-T001.md) | Build conversational assistant UI (drawer, prompt input, suggestions) | TODO | [P07-T011](../P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/P07-G_UNDO_REDO_AND_VALIDATION/P07-T011.md) | Antigravity | [#28](https://github.com/EduardoVitorInocencio/WearCraft/issues/28) |
| [P08-T002](P08-T002.md) | Implement mock AI service with structured mock responses | TODO | [P08-T001](P08-T001.md) | Antigravity | [#29](https://github.com/EduardoVitorInocencio/WearCraft/issues/29) |
| [P08-T003](P08-T003.md) | Integrate capability registry and propose validated design actions | TODO | [P08-T002](P08-T002.md) | Antigravity | [#93](https://github.com/EduardoVitorInocencio/WearCraft/issues/93) |
| [P08-T004](P08-T004.md) | Implement proposal preview, user confirmation, rejection, and stale handling | TODO | [P08-T003](P08-T003.md) | Antigravity | [#30](https://github.com/EduardoVitorInocencio/WearCraft/issues/30) |
| [P08-T005](P08-T005.md) | Implement action execution via the centralized design action executor | TODO | [P08-T004](P08-T004.md) | Antigravity | [#94](https://github.com/EduardoVitorInocencio/WearCraft/issues/94) |
| [P08-T006](P08-T006.md) | Implement local design repository (create, save, rename, update, duplicate, delete, reopen) | TODO | [P08-T005](P08-T005.md) | Antigravity | [#32](https://github.com/EduardoVitorInocencio/WearCraft/issues/32) |
| [P08-T007](P08-T007.md) | Build My Designs gallery | TODO | [P08-T006](P08-T006.md) | Antigravity | [#33](https://github.com/EduardoVitorInocencio/WearCraft/issues/33) |
| [P08-T008](P08-T008.md) | Implement PNG, JSON, and ZIP export with manifest | TODO | [P08-T007](P08-T007.md) | Antigravity | [#34](https://github.com/EduardoVitorInocencio/WearCraft/issues/34) |
