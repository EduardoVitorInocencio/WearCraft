# P06 — 3D Rendering Engine

Status: DONE | Owner: Antigravity | Milestone: P06 proposed; GitHub milestone not verified

## Phase contract

- Objective: 3d rendering engine delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: validate licensed T-shirt asset and registry contract; install Three.js, React Three Fiber, and React Three Drei; implement scene and GLB loading facade; implement camera controls, rotation, zoom, front/back views, reset; implement studio lighting and shadows; implement loading states, error handling, unsupported WebGL, resource disposal; validate mobile rendering behavior; connect rendering engine to the studio layout.
- Out of scope: later phases, other garments, garment customization operations (color, material, print, pattern), AI.
- Related specifications: `../../../specs/RENDERING_ENGINE_SPEC.md`, `../../../specs/UX_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-STUDIO-001–002, FR-GARMENT-001, FR-EXPORT-001.
- Prerequisites and phase dependency: P05 acceptance and licensed T-shirt asset. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Antigravity.
- Required libraries: Three.js, React Three Fiber, React Three Drei. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for 3d rendering engine.
- Technical risk: GLB license, mesh regions, UV quality, mobile WebGL support.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Asset audit and region mapping tests demonstrate supported and absent regions. Browser loads the approved model and exercises all failure states. Browser control tests confirm view and light changes without design mutation. Repeated mount/change browser test shows no stale resources; PNG capture works. Mobile rendering validated.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P06-T001](P06-T001.md) | Validate licensed T-shirt asset and registry contract | DONE | [P05-T004](../P05_APPLICATION_SHELL_AND_SCREEN_COMPOSITION/P05-T004.md); licensed T-shirt asset | Antigravity | [#16](https://github.com/EduardoVitorInocencio/WearCraft/issues/16) (closed) |
| [P06-T002](P06-T002.md) | Install Three.js, React Three Fiber, and React Three Drei | DONE | [P06-T001](P06-T001.md) | Antigravity | [#85](https://github.com/EduardoVitorInocencio/WearCraft/issues/85) (closed) |
| [P06-T003](P06-T003.md) | Implement scene and GLB loading facade | DONE | [P06-T002](P06-T002.md) | Antigravity | [#17](https://github.com/EduardoVitorInocencio/WearCraft/issues/17) (closed) |
| [P06-T004](P06-T004.md) | Implement camera controls, rotation, zoom, front/back views, reset | DONE | [P06-T003](P06-T003.md) | Antigravity | [#18](https://github.com/EduardoVitorInocencio/WearCraft/issues/18) (closed) |
| [P06-T005](P06-T005.md) | Implement studio lighting and shadows | DONE | [P06-T003](P06-T003.md) | Antigravity | [#84](https://github.com/EduardoVitorInocencio/WearCraft/issues/84) (closed) |
| [P06-T006](P06-T006.md) | Implement loading states, error handling, unsupported WebGL, resource disposal | DONE | [P06-T005](P06-T005.md) | Antigravity | [#19](https://github.com/EduardoVitorInocencio/WearCraft/issues/19) (closed) |
| [P06-T007](P06-T007.md) | Validate mobile rendering behavior | DONE | [P06-T006](P06-T006.md) | Antigravity | [#86](https://github.com/EduardoVitorInocencio/WearCraft/issues/86) (closed) |
| [P06-T008](P06-T008.md) | Connect rendering engine to the studio layout | DONE | [P06-T007](P06-T007.md) | Antigravity | [#87](https://github.com/EduardoVitorInocencio/WearCraft/issues/87) (closed) |
