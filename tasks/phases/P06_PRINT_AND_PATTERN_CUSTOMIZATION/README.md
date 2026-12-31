# P06 — Print & Pattern Customization

Status: TODO | Owner: Antigravity | Milestone: P06 proposed; GitHub milestone not verified

## Phase contract

- Objective: print & pattern customization delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: implement image intake and local asset persistence; render localized front and back decals; render repeatable full-surface patterns; add removal and lifecycle handling.
- Out of scope: later phases, other garments, and unrelated product features.
- Related specifications: `../../../specs/RENDERING_ENGINE_SPEC.md`, `../../../specs/ASSET_STORAGE_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-PRINT-001, FR-PATTERN-001.
- Prerequisites and phase dependency: P05 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Antigravity.
- Required libraries: IndexedDB, Three.js, React Three Fiber. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for print & pattern customization.
- Technical risk: UV seams and browser storage limits.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Valid and invalid image, quota and failed-read cases pass. Browser tests verify front/back placement and transforms. Visual smoke tests inspect UV seams and preservation of other layers. Removal, history and orphan cleanup tests pass.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P06-T001](P06-T001.md) | Implement image intake and local asset persistence | TODO | [P05-T004](../P05_MATERIAL_AND_TEXTURE_ENGINE/P05-T004.md) | Antigravity | [#24](https://github.com/EduardoVitorInocencio/WearCraft/issues/24) |
| [P06-T002](P06-T002.md) | Render localized front and back decals | TODO | [P06-T001](P06-T001.md) | Antigravity | [#25](https://github.com/EduardoVitorInocencio/WearCraft/issues/25) |
| [P06-T003](P06-T003.md) | Render repeatable full-surface patterns | TODO | [P06-T002](P06-T002.md) | Antigravity | [#26](https://github.com/EduardoVitorInocencio/WearCraft/issues/26) |
| [P06-T004](P06-T004.md) | Add removal and lifecycle handling | TODO | [P06-T003](P06-T003.md) | Antigravity | [#27](https://github.com/EduardoVitorInocencio/WearCraft/issues/27) |
