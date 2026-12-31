# P05 — Material & Texture Engine

Status: TODO | Owner: Antigravity | Milestone: P05 proposed; GitHub milestone not verified

## Phase contract

- Objective: material & texture engine delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: build serializable editor state and action executor; implement region color editing; implement fabric catalog and pbr application; build material inspector and advanced controls.
- Out of scope: later phases, other garments, and unrelated product features.
- Related specifications: `../../../specs/RENDERING_ENGINE_SPEC.md`, `../../../specs/FRONTEND_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-COLOR-001, FR-MATERIAL-001–002, FR-DESIGN-001.
- Prerequisites and phase dependency: P04 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Antigravity.
- Required libraries: Zustand, Three.js, React Three Fiber. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for material & texture engine.
- Technical risk: PBR interaction with UVs and regions.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Store tests cover invalid action, unrelated fields and redo branching. Browser and unit tests show independent colors and invalid input preservation. Render tests verify selected fabric and preserved unrelated layers. Bounds, disabled unsupported settings and immediate preview tests pass.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P05-T001](P05-T001.md) | Build serializable editor state and action executor | TODO | [P04-T004](../P04_3D_RENDERING_ENGINE/P04-T004.md) | Antigravity | [#20](https://github.com/EduardoVitorInocencio/WearCraft/issues/20) |
| [P05-T002](P05-T002.md) | Implement region color editing | TODO | [P05-T001](P05-T001.md) | Antigravity | [#21](https://github.com/EduardoVitorInocencio/WearCraft/issues/21) |
| [P05-T003](P05-T003.md) | Implement fabric catalog and PBR application | TODO | [P05-T002](P05-T002.md) | Antigravity | [#22](https://github.com/EduardoVitorInocencio/WearCraft/issues/22) |
| [P05-T004](P05-T004.md) | Build material inspector and advanced controls | TODO | [P05-T003](P05-T003.md) | Antigravity | [#23](https://github.com/EduardoVitorInocencio/WearCraft/issues/23) |
