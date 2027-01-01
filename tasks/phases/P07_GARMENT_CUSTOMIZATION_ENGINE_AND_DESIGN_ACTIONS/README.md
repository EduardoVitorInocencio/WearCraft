# P07 — Garment Customization Engine & Design Actions

Status: DONE | Owner: Antigravity | Milestone: P07 proposed; GitHub milestone not verified

## Phase contract

- Objective: garment customization engine & design actions delivers the phase capability defined in `../../ROADMAP.md`.
- Scope and deliverables: after validating the 3D renderer, implement manual garment customization capabilities incrementally. Each capability is implemented, tested, and connected to approved frontend controls before being exposed to AI.
- Internal milestones:
  - P07-A — Colors and Garment Regions: region system, base and region color customization (set_color, reset_color).
  - P07-B — Materials and PBR Properties: fabric material catalog, PBR application, PBR property customization (get_available_materials, set_material, reset_material, set_material_properties).
  - P07-C — Textures: physical texture customization (set_texture, set_texture_scale, set_texture_repeat, set_normal_scale, remove_texture).
  - P07-D — Image Upload and Decals: image upload, localized decal rendering (add_print, replace_print, set_print_position, set_print_scale, set_print_rotation, set_print_visibility, remove_print).
  - P07-E — Surface Patterns: surface pattern customization (set_pattern, set_pattern_repeat, set_pattern_scale, set_pattern_rotation, remove_pattern).
  - P07-F — Design Action Executor and Capability Contracts: centralized design action executor, complete design action registry and capability contracts.
  - P07-G — Undo, Redo, and Validation: undo, redo, design reset, validation rules and error handling.
- Out of scope: later phases, AI assistant implementation (P08), other garments, AI-generated assets (backend P16).
- Related specifications: `../../../specs/RENDERING_ENGINE_SPEC.md`, `../../../specs/FRONTEND_SPEC.md`, `../../../specs/AI_CAPABILITIES_SPEC.md`; `../../../SPEC.md`.
- Related requirements: FR-COLOR-001, FR-MATERIAL-001–002, FR-PRINT-001, FR-PATTERN-001, FR-DESIGN-001, FR-AI-001.
- Prerequisites and phase dependency: P06 acceptance. Current specs/ADRs are not marked APPROVED; resolve relevant decisions before implementation.
- Responsible: Antigravity.
- Required libraries: Zustand, Three.js, React Three Fiber. Introduce dependencies only when their task is authorized.
- Learning objective: understand the contracts, boundaries and verification approach for garment customization engine & design actions.
- Technical risk: UV conflicts, PBR interaction with regions, action executor duplication between manual and AI paths.
- Implementation sequence: complete the task IDs below in dependency order; do not advance without human task validation.
- Testing strategy: Store tests cover invalid action, unrelated fields and redo branching. Browser and unit tests show independent colors and invalid input preservation. Render tests verify selected fabric and preserved unrelated layers. Bounds, disabled unsupported settings and immediate preview tests pass.
- Phase acceptance: all listed task criteria pass, linked requirements are traced, and human acceptance is recorded. No capability is available to AI until: manual operation implemented, action contract defined, validation rules implemented, rendering behavior working, tests pass, human approval received.
- Definition of Done: test evidence, documentation, traceability and human approval are complete; no task status is inferred from planning.

## Task summary

| Task | Title | Milestone | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- | --- |
| [P07-T001](P07-A_COLORS_AND_GARMENT_REGIONS/P07-T001.md) | Implement garment region system and stable region identifiers | P07-A | DONE | [P06-T008](../P06_3D_RENDERING_ENGINE/P06-T008.md) | Antigravity | [#88](https://github.com/EduardoVitorInocencio/WearCraft/issues/88) (closed) |
| [P07-T002](P07-A_COLORS_AND_GARMENT_REGIONS/P07-T002.md) | Implement base and region color customization (set_color, reset_color) | P07-A | DONE | [P07-T001](P07-A_COLORS_AND_GARMENT_REGIONS/P07-T001.md) | Antigravity | [#21](https://github.com/EduardoVitorInocencio/WearCraft/issues/21) (closed) |
| [P07-T003](P07-B_MATERIALS_AND_PBR_PROPERTIES/P07-T003.md) | Implement fabric material catalog and PBR application (get_available_materials, set_material, reset_material) | P07-B | DONE | [P07-T002](P07-A_COLORS_AND_GARMENT_REGIONS/P07-T002.md) | Antigravity | [#22](https://github.com/EduardoVitorInocencio/WearCraft/issues/22) (closed) |
| [P07-T004](P07-B_MATERIALS_AND_PBR_PROPERTIES/P07-T004.md) | Implement PBR property customization (set_material_properties) | P07-B | DONE | [P07-T003](P07-B_MATERIALS_AND_PBR_PROPERTIES/P07-T003.md) | Antigravity | [#23](https://github.com/EduardoVitorInocencio/WearCraft/issues/23) (closed) |
| [P07-T005](P07-C_TEXTURES/P07-T005.md) | Implement physical texture customization (set_texture, set_texture_scale, set_texture_repeat, set_normal_scale, remove_texture) | P07-C | DONE | [P07-T004](P07-B_MATERIALS_AND_PBR_PROPERTIES/P07-T004.md) | Antigravity | [#89](https://github.com/EduardoVitorInocencio/WearCraft/issues/89) (closed) |
| [P07-T006](P07-D_IMAGE_UPLOAD_AND_DECALS/P07-T006.md) | Implement image upload and localized decal rendering (add_print, replace_print, set_print_position, set_print_scale, set_print_rotation, set_print_visibility, remove_print) | P07-D | DONE | [P07-T005](P07-C_TEXTURES/P07-T005.md) | Antigravity | [#24](https://github.com/EduardoVitorInocencio/WearCraft/issues/24) (closed) |
| [P07-T007](P07-E_SURFACE_PATTERNS/P07-T007.md) | Implement surface pattern customization (set_pattern, set_pattern_repeat, set_pattern_scale, set_pattern_rotation, remove_pattern) | P07-E | DONE | [P07-T006](P07-D_IMAGE_UPLOAD_AND_DECALS/P07-T006.md) | Antigravity | [#26](https://github.com/EduardoVitorInocencio/WearCraft/issues/26) (closed) |
| [P07-T008](P07-F_DESIGN_ACTION_EXECUTOR_AND_CAPABILITY_CONTRACTS/P07-T008.md) | Implement and validate the centralized design action executor | P07-F | DONE | [P07-T007](P07-E_SURFACE_PATTERNS/P07-T007.md) | Antigravity | [#20](https://github.com/EduardoVitorInocencio/WearCraft/issues/20) (closed) |
| [P07-T009](P07-F_DESIGN_ACTION_EXECUTOR_AND_CAPABILITY_CONTRACTS/P07-T009.md) | Define the complete design action registry and capability contracts | P07-F | DONE | [P07-T008](P07-F_DESIGN_ACTION_EXECUTOR_AND_CAPABILITY_CONTRACTS/P07-T008.md) | Antigravity | [#90](https://github.com/EduardoVitorInocencio/WearCraft/issues/90) (closed) |
| [P07-T010](P07-G_UNDO_REDO_AND_VALIDATION/P07-T010.md) | Implement undo, redo, and design reset | P07-G | DONE | [P07-T008](P07-F_DESIGN_ACTION_EXECUTOR_AND_CAPABILITY_CONTRACTS/P07-T008.md) | Antigravity | [#91](https://github.com/EduardoVitorInocencio/WearCraft/issues/91) (closed) |
| [P07-T011](P07-G_UNDO_REDO_AND_VALIDATION/P07-T011.md) | Implement validation rules and error handling | P07-G | DONE | [P07-T010](P07-G_UNDO_REDO_AND_VALIDATION/P07-T010.md) | Antigravity | [#92](https://github.com/EduardoVitorInocencio/WearCraft/issues/92) (closed) |

## Capability availability rule

A capability must only become available to the AI when:
1. Its manual operation is implemented.
2. Its action contract is defined.
3. Its validation rules are implemented.
4. Its rendering behavior is working.
5. Its tests pass.
6. Human approval has been received.
