# P04 — 3D Rendering Engine

Status: TODO | Owner: Antigravity | Milestone: P04 proposed; GitHub milestone not verified

## Phase contract

- Objective: 3d rendering engine delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: validate licensed t-shirt asset and registry contract; implement scene and glb loading facade; implement camera, views and lighting; add capture, disposal and webgl smoke coverage.
- Out of scope: later phases, other garments, and unrelated product features.
- Related specifications: `../../../specs/RENDERING_ENGINE_SPEC.md`, `../../../specs/UX_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-STUDIO-001–002, FR-GARMENT-001, FR-EXPORT-001.
- Prerequisites and phase dependency: P03 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Antigravity.
- Required libraries: Three.js, React Three Fiber, React Three Drei. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for 3d rendering engine.
- Technical risk: GLB license, mesh regions and UV quality.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Asset audit and region mapping tests demonstrate supported and absent regions. Browser loads the approved model and exercises all failure states. Browser control tests confirm view and light changes without design mutation. Repeated mount/change browser test shows no stale resources; PNG capture works.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P04-T001](P04-T001.md) | Validate licensed T-shirt asset and registry contract | BLOCKED | [P03-T004](../P03_APPLICATION_SHELL_AND_NAVIGATION/P03-T004.md) | Antigravity | [#16](https://github.com/EduardoVitorInocencio/WearCraft/issues/16) |
| [P04-T002](P04-T002.md) | Implement scene and GLB loading facade | TODO | [P04-T001](P04-T001.md) | Antigravity | [#17](https://github.com/EduardoVitorInocencio/WearCraft/issues/17) |
| [P04-T003](P04-T003.md) | Implement camera, views and lighting | TODO | [P04-T002](P04-T002.md) | Antigravity | [#18](https://github.com/EduardoVitorInocencio/WearCraft/issues/18) |
| [P04-T004](P04-T004.md) | Add capture, disposal and WebGL smoke coverage | TODO | [P04-T003](P04-T003.md) | Antigravity | [#19](https://github.com/EduardoVitorInocencio/WearCraft/issues/19) |
