# Requirements Traceability Matrix

ID: WC-TRACE-001 | Version: 0.4.9 | Status: APPROVED | Updated: 2026-12-31

All 20 MVP functional requirements map to planned tasks, candidate acceptance checks and tests. The specification baseline, all 18 ADRs, Phase P00 (`P00-T001`–`P00-T004`), Phase P01 (`P01-T001`–`P01-T004`), and Phase P02 (`P02-T001`–`P02-T004`) are approved/DONE; Phase P03 (`P03-T001`) is `IN_REVIEW` awaiting human validation. Actual commits below reflect local feature-branch history (`feature/p01-api-contracts-and-mock-architecture`, `feature/p02-frontend-setup-and-dependencies`, and `feature/p03-design-system-and-component-playground`); no PRs have been opened automatically. Phase renumbering mapping is in `../tasks/ROADMAP.md` (P01 unchanged; P02 = Frontend Setup; P03 = Design System & Component Playground; P04 = Reusable UI & Domain Components; P05 = Application Shell; P06 = 3D Rendering; P07 = Garment Customization Engine & Design Actions with milestones P07-A…P07-G; P08 = Mock AI Assistant, Design Persistence & Export; P09 = Frontend Integration & Quality).

| Requirement | Specification | ADR | Phase | Tasks | Acceptance/test evidence | Issues | Planned branch/commit | Actual commit/PR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-STUDIO-001 Open studio | [RENDERING_ENGINE_SPEC](RENDERING_ENGINE_SPEC.md) | ADR-007 | P06/P09 | P06-T003, P09-T004 | Browser WebGL load/error states | [#17](https://github.com/EduardoVitorInocencio/WearCraft/issues/17), [#39](https://github.com/EduardoVitorInocencio/WearCraft/issues/39) | `feature/p06-3d-rendering-engine`; commit in task file | — |
| FR-STUDIO-002 Inspect garment | [RENDERING_ENGINE_SPEC](RENDERING_ENGINE_SPEC.md) | ADR-007 | P06 | P06-T004, P06-T005 | Camera/view/light browser controls | [#18](https://github.com/EduardoVitorInocencio/WearCraft/issues/18), [#84](https://github.com/EduardoVitorInocencio/WearCraft/issues/84) | `feature/p06-3d-rendering-engine`; commit in task file | — |
| FR-GARMENT-001 Select region | [RENDERING_ENGINE_SPEC](RENDERING_ENGINE_SPEC.md) | ADR-007 | P06/P07 | P06-T001, P07-T001 | Region mapping and absent-region handling | [#16](https://github.com/EduardoVitorInocencio/WearCraft/issues/16), [#88](https://github.com/EduardoVitorInocencio/WearCraft/issues/88) | `feature/p06-3d-rendering-engine`, `feature/p07-garment-customization-engine-and-design-actions` | — |
| FR-COLOR-001 Edit color | [FRONTEND_SPEC](FRONTEND_SPEC.md), [AI_CAPABILITIES_SPEC](AI_CAPABILITIES_SPEC.md) | ADR-004 | P07-A | P07-T002 | Valid/invalid color and undo | [#21](https://github.com/EduardoVitorInocencio/WearCraft/issues/21) | `feature/p07-garment-customization-engine-and-design-actions` | — |
| FR-MATERIAL-001 Choose fabric | [RENDERING_ENGINE_SPEC](RENDERING_ENGINE_SPEC.md), [AI_CAPABILITIES_SPEC](AI_CAPABILITIES_SPEC.md) | ADR-007 | P07-B | P07-T003 | Fabric catalog and layer preservation | [#22](https://github.com/EduardoVitorInocencio/WearCraft/issues/22) | `feature/p07-garment-customization-engine-and-design-actions` | — |
| FR-MATERIAL-002 Edit PBR values | [RENDERING_ENGINE_SPEC](RENDERING_ENGINE_SPEC.md), [AI_CAPABILITIES_SPEC](AI_CAPABILITIES_SPEC.md) | ADR-007 | P07-B | P07-T004 | PBR bounds and preview | [#23](https://github.com/EduardoVitorInocencio/WearCraft/issues/23) | `feature/p07-garment-customization-engine-and-design-actions` | — |
| FR-PRINT-001 Upload and place print | [ASSET_STORAGE_SPEC](ASSET_STORAGE_SPEC.md), [AI_CAPABILITIES_SPEC](AI_CAPABILITIES_SPEC.md) | ADR-011 | P07-D | P07-T006 | Upload, decal, placement and removal | [#24](https://github.com/EduardoVitorInocencio/WearCraft/issues/24) | `feature/p07-garment-customization-engine-and-design-actions` | — |
| FR-PATTERN-001 Apply surface pattern | [RENDERING_ENGINE_SPEC](RENDERING_ENGINE_SPEC.md), [AI_CAPABILITIES_SPEC](AI_CAPABILITIES_SPEC.md) | ADR-007 | P07-E | P07-T007 | UV repeat, seam and removal | [#26](https://github.com/EduardoVitorInocencio/WearCraft/issues/26) | `feature/p07-garment-customization-engine-and-design-actions` | — |
| FR-AI-001 Request change | [AI_ENGINE_SPEC](AI_ENGINE_SPEC.md), [AI_CAPABILITIES_SPEC](AI_CAPABILITIES_SPEC.md) | ADR-013/014 | P01/P07/P08 | P01-T002, P01-T003, P07-T009, P08-T001, P08-T002, P08-T003 | Prompt, context and action validation | [#5](https://github.com/EduardoVitorInocencio/WearCraft/issues/5), [#6](https://github.com/EduardoVitorInocencio/WearCraft/issues/6), [#90](https://github.com/EduardoVitorInocencio/WearCraft/issues/90), [#28](https://github.com/EduardoVitorInocencio/WearCraft/issues/28), [#29](https://github.com/EduardoVitorInocencio/WearCraft/issues/29), [#93](https://github.com/EduardoVitorInocencio/WearCraft/issues/93) | `feature/p01-api-contracts-and-mock-architecture`, `feature/p08-mock-ai-assistant-design-persistence-and-export` | P01 contracts/mocks DONE (`a2f66f8`, `a8ef6f3`) |
| FR-AI-002 Approve proposal | [AI_ENGINE_SPEC](AI_ENGINE_SPEC.md), [AI_CAPABILITIES_SPEC](AI_CAPABILITIES_SPEC.md) | ADR-015 | P08 | P08-T004, P08-T005 | Preview, reject, stale confirmation | [#30](https://github.com/EduardoVitorInocencio/WearCraft/issues/30), [#94](https://github.com/EduardoVitorInocencio/WearCraft/issues/94) | `feature/p08-mock-ai-assistant-design-persistence-and-export` | — |
| FR-AI-003 Generate imagery | [IMAGE_GENERATION_SPEC](IMAGE_GENERATION_SPEC.md) | ADR-013/014 | P01 / P08 (mock) / P16 (real) | P01-T002, P01-T004, P08-T002 | Print/pattern generation failures (mock) | [#5](https://github.com/EduardoVitorInocencio/WearCraft/issues/5), [#7](https://github.com/EduardoVitorInocencio/WearCraft/issues/7), [#29](https://github.com/EduardoVitorInocencio/WearCraft/issues/29) | `feature/p01-api-contracts-and-mock-architecture`, `feature/p08-mock-ai-assistant-design-persistence-and-export` | P01 contracts/presets DONE (`a2f66f8`, `aebda63`) |
| FR-DESIGN-001 Edit history | [FRONTEND_SPEC](FRONTEND_SPEC.md), [AI_CAPABILITIES_SPEC](AI_CAPABILITIES_SPEC.md) | ADR-004 | P05/P07 | P05-T003, P07-T010 | History and redo branching | [#14](https://github.com/EduardoVitorInocencio/WearCraft/issues/14), [#91](https://github.com/EduardoVitorInocencio/WearCraft/issues/91) | `feature/p05-application-shell-and-screen-composition`, `feature/p07-garment-customization-engine-and-design-actions` | — |
| FR-DESIGN-002 Manage designs | [DATABASE_SPEC](DATABASE_SPEC.md), [EXPORT_SPEC](EXPORT_SPEC.md) | ADR-006/010 | P01/P08 | P01-T003, P01-T004, P08-T006, P08-T007 | Local/owned lifecycle and reopen fidelity | [#6](https://github.com/EduardoVitorInocencio/WearCraft/issues/6), [#7](https://github.com/EduardoVitorInocencio/WearCraft/issues/7), [#32](https://github.com/EduardoVitorInocencio/WearCraft/issues/32), [#33](https://github.com/EduardoVitorInocencio/WearCraft/issues/33) | `feature/p01-api-contracts-and-mock-architecture`, `feature/p08-mock-ai-assistant-design-persistence-and-export` | P01 client/IndexedDB DONE (`a8ef6f3`, `aebda63`) |
| FR-AUTH-001 Account lifecycle | [AUTHENTICATION_SPEC](AUTHENTICATION_SPEC.md) | ADR-012 | P01/P05/P11/P17 | P01-T002, P01-T004, P05-T004, P11-T001, P11-T002, P11-T003 | Registration and session lifecycle | [#5](https://github.com/EduardoVitorInocencio/WearCraft/issues/5), [#7](https://github.com/EduardoVitorInocencio/WearCraft/issues/7), [#15](https://github.com/EduardoVitorInocencio/WearCraft/issues/15), [#44](https://github.com/EduardoVitorInocencio/WearCraft/issues/44), [#45](https://github.com/EduardoVitorInocencio/WearCraft/issues/45), [#46](https://github.com/EduardoVitorInocencio/WearCraft/issues/46) | `feature/p01-api-contracts-and-mock-architecture`, `feature/p05-application-shell-and-screen-composition` | P01 contracts/mock auth DONE (`a2f66f8`, `aebda63`) |
| FR-AUTH-002 Enforce ownership | [SECURITY_SPEC](SECURITY_SPEC.md) | ADR-012 | P11/P13/P17 | P11-T004, P13-T001, P13-T003, P17-T004 | Two-user ownership denial | [#47](https://github.com/EduardoVitorInocencio/WearCraft/issues/47), [#52](https://github.com/EduardoVitorInocencio/WearCraft/issues/52), [#54](https://github.com/EduardoVitorInocencio/WearCraft/issues/54) | `feature/p11-authentication-and-user-management` | — |
| FR-EXPORT-001 Export PNG | [EXPORT_SPEC](EXPORT_SPEC.md) | ADR-003 | P08 | P08-T008 | PNG capture and failure | [#34](https://github.com/EduardoVitorInocencio/WearCraft/issues/34) | `feature/p08-mock-ai-assistant-design-persistence-and-export` | — |
| FR-EXPORT-002 Export JSON | [EXPORT_SPEC](EXPORT_SPEC.md) | ADR-003 | P08 | P08-T008 | Versioned JSON round-trip | [#34](https://github.com/EduardoVitorInocencio/WearCraft/issues/34) | `feature/p08-mock-ai-assistant-design-persistence-and-export` | — |
| FR-EXPORT-003 Export ZIP | [EXPORT_SPEC](EXPORT_SPEC.md) | ADR-003 | P08 | P08-T008 | ZIP reconstruction and missing assets | [#34](https://github.com/EduardoVitorInocencio/WearCraft/issues/34) | `feature/p08-mock-ai-assistant-design-persistence-and-export` | — |
| FR-PREF-001 Preferences | [DESIGN_SYSTEM_SPEC](DESIGN_SYSTEM_SPEC.md) | ADR-016/017 | P02/P03/P05 | P02-T002, P03-T001, P03-T004, P05-T004 | Theme and locale persistence | [#76](https://github.com/EduardoVitorInocencio/WearCraft/issues/76), [#9](https://github.com/EduardoVitorInocencio/WearCraft/issues/9), [#11](https://github.com/EduardoVitorInocencio/WearCraft/issues/11), [#15](https://github.com/EduardoVitorInocencio/WearCraft/issues/15) | `feature/p02-frontend-setup-and-dependencies`, `feature/p03-design-system-and-component-playground` | P02-T002 DONE (`db64773`); P03-T001 IN_REVIEW (`395078b`, `613df78`, `bc4c733`) |
| FR-UX-001 Responsive accessible editor | [UX_SPEC](UX_SPEC.md) | ADR-017 | P02/P03/P05/P09 | P02-T001, P02-T003, P02-T004, P03-T001, P03-T003, P05-T001, P05-T002, P09-T001, P09-T002 | Accessibility and responsive checks | [#8](https://github.com/EduardoVitorInocencio/WearCraft/issues/8), [#77](https://github.com/EduardoVitorInocencio/WearCraft/issues/77), [#78](https://github.com/EduardoVitorInocencio/WearCraft/issues/78), [#9](https://github.com/EduardoVitorInocencio/WearCraft/issues/9), [#10](https://github.com/EduardoVitorInocencio/WearCraft/issues/10), [#12](https://github.com/EduardoVitorInocencio/WearCraft/issues/12), [#13](https://github.com/EduardoVitorInocencio/WearCraft/issues/13), [#36](https://github.com/EduardoVitorInocencio/WearCraft/issues/36), [#37](https://github.com/EduardoVitorInocencio/WearCraft/issues/37) | `feature/p02-frontend-setup-and-dependencies`, `feature/p03-design-system-and-component-playground` | P02-T001/T003/T004 DONE (`b9243ae`, `4c5a51e`, `5ec548b`); P03-T001 IN_REVIEW (`c5406de`, `395078b`, `bc4c733`) |

## AI capability traceability matrix

The `yes` values below mean eligible for future AI exposure after the six gates in [AI_CAPABILITIES_SPEC §2](AI_CAPABILITIES_SPEC.md#2-capability-availability-rule). They do not mean enabled today. No P07 manual operation, rendering check, automated test, or human capability approval is recorded as complete, so the active AI capability set is empty. `no (UI-only)` operations remain unavailable to AI. Each action uses the contract in §3, the parameter restrictions in §5, the executor in P07-T008, and validation in P07-T011 before the mock assistant may propose it.

| Capability ID | Action | Functional requirement | Customization task | Action contract | Validation rules | Rendering behavior | Automated tests | AI eligibility after gate | GitHub issue |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-COLOR-001 | `set_color` | FR-COLOR-001 | P07-T002 | AI_CAPABILITIES_SPEC §3.1 | AI_CAPABILITIES_SPEC §7 | P07-T002 render update | Color unit/render tests | yes | [#21](https://github.com/EduardoVitorInocencio/WearCraft/issues/21) |
| CAP-COLOR-002 | `reset_color` | FR-COLOR-001 | P07-T002 | AI_CAPABILITIES_SPEC §3.1 | AI_CAPABILITIES_SPEC §7 | P07-T002 render update | Color reset tests | yes | [#21](https://github.com/EduardoVitorInocencio/WearCraft/issues/21) |
| CAP-MATERIAL-001 | `get_available_materials` | FR-MATERIAL-001 | P07-T003 | AI_CAPABILITIES_SPEC §3.2 | AI_CAPABILITIES_SPEC §7 | n/a (catalog query) | Catalog tests | yes | [#22](https://github.com/EduardoVitorInocencio/WearCraft/issues/22) |
| CAP-MATERIAL-002 | `set_material` | FR-MATERIAL-001 | P07-T003 | AI_CAPABILITIES_SPEC §3.2 | AI_CAPABILITIES_SPEC §7 | P07-T003 material apply | Material application tests | yes | [#22](https://github.com/EduardoVitorInocencio/WearCraft/issues/22) |
| CAP-MATERIAL-003 | `reset_material` | FR-MATERIAL-001 | P07-T003 | AI_CAPABILITIES_SPEC §3.2 | AI_CAPABILITIES_SPEC §7 | P07-T003 material reset | Material reset tests | yes | [#22](https://github.com/EduardoVitorInocencio/WearCraft/issues/22) |
| CAP-PBR-001 | `set_material_properties` | FR-MATERIAL-002 | P07-T004 | AI_CAPABILITIES_SPEC §3.3 | AI_CAPABILITIES_SPEC §7 | P07-T004 PBR update | PBR bounds tests | yes | [#23](https://github.com/EduardoVitorInocencio/WearCraft/issues/23) |
| CAP-TEXTURE-001 | `set_texture` | FR-MATERIAL-001 | P07-T005 | AI_CAPABILITIES_SPEC §3.4 | AI_CAPABILITIES_SPEC §7 | P07-T005 texture apply | Texture tests | yes | [#89](https://github.com/EduardoVitorInocencio/WearCraft/issues/89) |
| CAP-TEXTURE-002 | `set_texture_scale` | FR-MATERIAL-001 | P07-T005 | AI_CAPABILITIES_SPEC §3.4 | AI_CAPABILITIES_SPEC §7 | P07-T005 texture scale | Texture tests | yes | [#89](https://github.com/EduardoVitorInocencio/WearCraft/issues/89) |
| CAP-TEXTURE-003 | `set_texture_repeat` | FR-MATERIAL-001 | P07-T005 | AI_CAPABILITIES_SPEC §3.4 | AI_CAPABILITIES_SPEC §7 | P07-T005 texture repeat | Texture tests | yes | [#89](https://github.com/EduardoVitorInocencio/WearCraft/issues/89) |
| CAP-TEXTURE-004 | `set_normal_scale` | FR-MATERIAL-001 | P07-T005 | AI_CAPABILITIES_SPEC §3.4 | AI_CAPABILITIES_SPEC §7 | P07-T005 normal scale | Normal map tests | yes | [#89](https://github.com/EduardoVitorInocencio/WearCraft/issues/89) |
| CAP-TEXTURE-005 | `remove_texture` | FR-MATERIAL-001 | P07-T005 | AI_CAPABILITIES_SPEC §3.4 | AI_CAPABILITIES_SPEC §7 | P07-T005 texture removal | Texture removal tests | yes | [#89](https://github.com/EduardoVitorInocencio/WearCraft/issues/89) |
| CAP-PRINT-001 | `add_print` | FR-PRINT-001 | P07-T006 | AI_CAPABILITIES_SPEC §3.5 | AI_CAPABILITIES_SPEC §7 | P07-T006 decal render | Print placement tests | yes | [#24](https://github.com/EduardoVitorInocencio/WearCraft/issues/24) |
| CAP-PRINT-002 | `replace_print` | FR-PRINT-001 | P07-T006 | AI_CAPABILITIES_SPEC §3.5 | AI_CAPABILITIES_SPEC §7 | P07-T006 print replace | Print replacement tests | yes | [#24](https://github.com/EduardoVitorInocencio/WearCraft/issues/24) |
| CAP-PRINT-003 | `set_print_position` | FR-PRINT-001 | P07-T006 | AI_CAPABILITIES_SPEC §3.5 | AI_CAPABILITIES_SPEC §7 | P07-T006 print position | Print transform tests | yes | [#24](https://github.com/EduardoVitorInocencio/WearCraft/issues/24) |
| CAP-PRINT-004 | `set_print_scale` | FR-PRINT-001 | P07-T006 | AI_CAPABILITIES_SPEC §3.5 | AI_CAPABILITIES_SPEC §7 | P07-T006 print scale | Print transform tests | yes | [#24](https://github.com/EduardoVitorInocencio/WearCraft/issues/24) |
| CAP-PRINT-005 | `set_print_rotation` | FR-PRINT-001 | P07-T006 | AI_CAPABILITIES_SPEC §3.5 | AI_CAPABILITIES_SPEC §7 | P07-T006 print rotation | Print transform tests | yes | [#24](https://github.com/EduardoVitorInocencio/WearCraft/issues/24) |
| CAP-PRINT-006 | `set_print_visibility` | FR-PRINT-001 | P07-T006 | AI_CAPABILITIES_SPEC §3.5 | AI_CAPABILITIES_SPEC §7 | P07-T006 print visibility | Print visibility tests | yes | [#24](https://github.com/EduardoVitorInocencio/WearCraft/issues/24) |
| CAP-PRINT-007 | `remove_print` | FR-PRINT-001 | P07-T006 | AI_CAPABILITIES_SPEC §3.5 | AI_CAPABILITIES_SPEC §7 | P07-T006 print remove | Print removal tests | yes | [#24](https://github.com/EduardoVitorInocencio/WearCraft/issues/24) |
| CAP-PATTERN-001 | `set_pattern` | FR-PATTERN-001 | P07-T007 | AI_CAPABILITIES_SPEC §3.6 | AI_CAPABILITIES_SPEC §7 | P07-T007 pattern apply | Pattern tests | yes | [#26](https://github.com/EduardoVitorInocencio/WearCraft/issues/26) |
| CAP-PATTERN-002 | `set_pattern_repeat` | FR-PATTERN-001 | P07-T007 | AI_CAPABILITIES_SPEC §3.6 | AI_CAPABILITIES_SPEC §7 | P07-T007 pattern repeat | Pattern tests | yes | [#26](https://github.com/EduardoVitorInocencio/WearCraft/issues/26) |
| CAP-PATTERN-003 | `set_pattern_scale` | FR-PATTERN-001 | P07-T007 | AI_CAPABILITIES_SPEC §3.6 | AI_CAPABILITIES_SPEC §7 | P07-T007 pattern scale | Pattern tests | yes | [#26](https://github.com/EduardoVitorInocencio/WearCraft/issues/26) |
| CAP-PATTERN-004 | `set_pattern_rotation` | FR-PATTERN-001 | P07-T007 | AI_CAPABILITIES_SPEC §3.6 | AI_CAPABILITIES_SPEC §7 | P07-T007 pattern rotation | Pattern tests | yes | [#26](https://github.com/EduardoVitorInocencio/WearCraft/issues/26) |
| CAP-PATTERN-005 | `remove_pattern` | FR-PATTERN-001 | P07-T007 | AI_CAPABILITIES_SPEC §3.6 | AI_CAPABILITIES_SPEC §7 | P07-T007 pattern remove | Pattern removal tests | yes | [#26](https://github.com/EduardoVitorInocencio/WearCraft/issues/26) |
| CAP-DESIGN-001 | `reset_design` | FR-DESIGN-001 | P07-T010 | AI_CAPABILITIES_SPEC §3.7 | AI_CAPABILITIES_SPEC §7 | n/a (state reset) | History tests | no (UI-only) | [#91](https://github.com/EduardoVitorInocencio/WearCraft/issues/91) |
| CAP-DESIGN-002 | `reset_region` | FR-DESIGN-001 | P07-T010 | AI_CAPABILITIES_SPEC §3.7 | AI_CAPABILITIES_SPEC §7 | n/a (state reset) | History tests | no (UI-only) | [#91](https://github.com/EduardoVitorInocencio/WearCraft/issues/91) |
| CAP-DESIGN-003 | `reset_property` | FR-DESIGN-001 | P07-T010 | AI_CAPABILITIES_SPEC §3.7 | AI_CAPABILITIES_SPEC §7 | n/a (state reset) | History tests | no (UI-only) | [#91](https://github.com/EduardoVitorInocencio/WearCraft/issues/91) |
| CAP-DESIGN-004 | `undo` | FR-DESIGN-001 | P07-T010 | AI_CAPABILITIES_SPEC §3.7 | AI_CAPABILITIES_SPEC §7 | n/a (state restore) | Undo/redo tests | no (UI-only) | [#91](https://github.com/EduardoVitorInocencio/WearCraft/issues/91) |
| CAP-DESIGN-005 | `redo` | FR-DESIGN-001 | P07-T010 | AI_CAPABILITIES_SPEC §3.7 | AI_CAPABILITIES_SPEC §7 | n/a (state restore) | Undo/redo tests | no (UI-only) | [#91](https://github.com/EduardoVitorInocencio/WearCraft/issues/91) |

## Design action executor traceability

| Component | Specification | Task | Tests | Validation | Issue |
| --- | --- | --- | --- | --- | --- |
| Centralized design action executor | FRONTEND_SPEC §state, AI_CAPABILITIES_SPEC §3 | P07-T008 | Store tests: invalid action, unrelated fields, redo branching | Schema, region, material, asset, range validation | [#20](https://github.com/EduardoVitorInocencio/WearCraft/issues/20) |
| Zustand design store | FRONTEND_SPEC §state | P07-T008 | Revision increment, state persistence | Serializable state, no Three.js objects | [#20](https://github.com/EduardoVitorInocencio/WearCraft/issues/20) |
| Capability registry | AI_CAPABILITIES_SPEC §4 | P07-T009 | Registry completeness and six-gate tests | No AI activation before manual implementation and approval | [#90](https://github.com/EduardoVitorInocencio/WearCraft/issues/90) |
| Action validation | AI_CAPABILITIES_SPEC §7 | P07-T011 | Invalid action rejection, state preservation | Required params, regions, materials, assets, ranges | [#92](https://github.com/EduardoVitorInocencio/WearCraft/issues/92) |

## Contract reconciliation before implementation

The contract reconciliation was completed in P01-T001:

1. **Discriminated DesignAction union**: `contracts/openapi.yaml` `DesignAction`
   was converted from a broad object with one `type` enum and optional fields
   to a discriminated union using OpenAPI 3.1 `discriminator` with `oneOf`
   mapping. Each action type (set_color, reset_color, set_material,
   reset_material, set_material_properties, set_texture, set_texture_scale,
   set_texture_repeat, set_normal_scale, remove_texture, add_print,
   replace_print, set_print_position, set_print_scale, set_print_rotation,
   set_print_visibility, remove_print, set_pattern, set_pattern_repeat,
   set_pattern_scale, set_pattern_rotation, remove_pattern, reset_design,
   reset_region, reset_property) now has its own per-action schema containing
   only its relevant fields, matching the TypeScript union in
   AI_CAPABILITIES_SPEC.md §3.

2. **`get_available_materials` catalog query**: Resolved as a read-only
   catalog query served by the existing `GET /materials` endpoint
   (already defined in OpenAPI). It is NOT part of the `DesignAction`
   discriminated union because it does not mutate design state. Documented
   in `contracts/openapi.yaml` `/materials` GET operation description and
   in `AI_CAPABILITIES_SPEC.md` §3.2 and §11.

All contract examples, bounds, and error codes were added. The pending
contract decision is resolved; no implementation infers or enables
operations not in the approved contract.

### P01-T003 typed client and MSW contract architecture (DONE)

- **Shared contract artifacts**: JSON Schema 2020-12 definitions in `contracts/schemas/` and canonical valid/invalid/error examples in `contracts/examples/`.
- **Frontend contract boundary**: strict TypeScript types (`frontend/src/types/api.ts`), runtime contract validators (`frontend/src/mocks/handlers/contractValidator.ts`), JSON fixtures (`frontend/src/mocks/fixtures/`), pure route handlers + MSW v2 adapter bindings (`frontend/src/mocks/handlers/routes.ts`, `mswAdapter.ts`), and typed HTTP client (`frontend/src/services/apiClient.ts`).
- **Contract verification evidence**: `frontend/tests/unit/contractValidator.test.ts` and `frontend/tests/integration/apiContract.test.ts` verify all 21 OpenAPI operations, all 25 discriminated `DesignAction` variants, ownership (non-disclosing 404), optimistic concurrency (409), upload guards (413/422), AI proposal confirmation/rejection/staleness, and error scenario preservation (18/18 passing via `node --test`; validated and approved by human developer).

### P01-T004 IndexedDB persistence and mock/real mode behavior (DONE)

- **Environment & fail-closed mode guard**: `frontend/src/config/apiMode.ts` enforces explicit `VITE_API_MODE` (`mock` | `real`), rejects `mock` and missing/invalid `VITE_API_BASE_URL` in production builds, and gates MSW/mock credentials via `assertMockModeAllowed`.
- **IndexedDB schema & binary lifecycle**: `frontend/src/services/localStorageSchema.ts` and `localDesignStorage.ts` define `wearcraft_local` v2 (`designs`, `assets`, `meta`), deterministic `0 -> 1 -> 2` upgrades, downgrade rejection, transactional `QUOTA_EXCEEDED` rollback, reference-safe asset deletion (`ASSET_IN_USE`), expired pending AI asset reconciliation, explicit idempotent draft import plans, and labeled mock session markers that preserve anonymous drafts on logout (`frontend/src/mocks/handlers/mockRuntimeConfig.ts`).
- **Verification evidence**: `frontend/tests/unit/apiMode.test.ts` and `frontend/tests/integration/localDesignStorage.test.ts` pass alongside P01-T003 suites (**31/31 passing** via `node --test`; validated and approved by human developer).

### P02-T001 Vite, React, and TypeScript workspace initialization (DONE)

- **Workspace & toolchain**: `frontend/package.json`, `frontend/package-lock.json`, `frontend/vite.config.ts`, `frontend/tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json`, `frontend/index.html`, `frontend/src/vite-env.d.ts`, `frontend/src/main.tsx`, and `frontend/src/app/App.tsx`. Package manager (`npm`) and Tailwind CSS major version (**Tailwind CSS v4** with `@tailwindcss/vite`, to be installed in P02-T002) are pinned by human approval.
- **Verification evidence**: `npm --prefix frontend install` (0 vulnerabilities), `npm --prefix frontend run typecheck` (0 errors), `npm --prefix frontend run build` (passed), Vite dev server smoke check (`HTTP 200`), and `npm --prefix frontend run test:contracts` (**34/34 passing**; validated and approved by human developer).

### P02-T002 Tailwind CSS v4, Radix UI, and i18n foundation (DONE)

- **Toolchain & localization foundation**: Tailwind CSS v4 (`tailwindcss` + `@tailwindcss/vite`) wired in `frontend/vite.config.ts` and `frontend/src/styles/index.css`; unified tree-shakeable `radix-ui` primitives re-exported via `frontend/src/components/ui/radixPrimitives.ts`; `i18next` v27 + `react-i18next` v18 configured in `frontend/src/i18n/config.ts` with `en`/`pt-BR` empty namespace placeholders (`common`, `studio`, `ai`, `designs`, `export`, `account`, `errors`), English fallback (`fallbackLng: 'en'`), and missing-key logging.
- **Verification evidence**: `npm --prefix frontend run build` (0 TS errors, compiled Tailwind CSS bundle emitted) and `npm --prefix frontend run test:contracts` (**41/41 passing**; validated and approved by human developer).

### P02-T003 Lint, typecheck, test, and build tooling (DONE)

- **Quality tooling**: ESLint v9 flat config (`frontend/eslint.config.js`), Prettier v3 (`frontend/.prettierrc.json`, `.prettierignore`), Vitest v3 + jsdom + React Testing Library (`frontend/vitest.config.ts`, `frontend/tests/setup.ts`, `frontend/tests/unit/vitestSetup.spec.tsx`), and full npm scripts (`dev`, `lint`, `format`, `format:check`, `typecheck`, `test`, `test:watch`, `test:contracts`, `build`, `preview`).
- **Verification evidence**: `lint` (0 errors), `format:check` (passed), `typecheck` (0 errors), `test` (Vitest 1/1 passed), `build` (passed), and `test:contracts` (**41/41 passing**; validated and approved by human developer).

### P02-T004 Scaffold and scoped agent instructions validation (DONE)

- **Validation artifacts**: synchronized `frontend/AGENTS.md` and `frontend/GEMINI.md` with P02 baseline and quality commands, pruned redundant `.gitkeep` files from populated directories while preserving `.gitkeep` on every empty leaf directory, and added `frontend/tests/unit/scaffoldAndInstructions.test.ts`.
- **Verification evidence**: `scripts/check-agent-instructions.ps1` (all mirrors match), `lint` (0 errors), `format:check` (passed), `typecheck` (0 errors), `test` (Vitest 1/1 passed), `build` (passed), and `test:contracts` (**45/45 passing**; validated and approved by human developer; Phase P02 DONE).

### P03-T001 Figma audit and design token mapping (IN_REVIEW)

- **Token & audit artifacts**: audited official Figma file (`sVORBVqngWbcoMSmAMQgQO`) canonical pages (`3:5`, `3:8`, `3:11`) while excluding `3:10` Prototype Archive and `11:649`/`11:650` reference sections; exported W3C DTCG token JSON (`design/tokens/wearcraft.tokens.json`) and audit report (`design/references/FIGMA_TOKEN_AUDIT.md`); mapped primitive, semantic light/dark, garment swatch, spacing, sizing, radii, typography, shadow, breakpoint, and motion tokens to Tailwind CSS v4 (`frontend/src/styles/tokens.css`, `frontend/src/styles/tokens.ts`); added light/dark theme utility (`frontend/src/utils/theme.ts`) preserving theme-independent garment swatch tokens.
- **Verification evidence**: `format:check` (passed), `lint` (0 errors), `typecheck` (0 errors), `test` (Vitest **6/6 passing**, including `theme.spec.ts`), `build` (passed, Tailwind v4 bundle `11.91 kB`), `test:contracts` (**51/51 passing**, including `designTokens.test.ts` parity, WCAG AA contrast >= 4.5:1, garment swatch invariance, and compiled bundle checks), and `scripts/check-agent-instructions.ps1` (all mirrors match). Awaiting human validation before marking `DONE`.

Nonfunctional requirements map through `NON_FUNCTIONAL_REQUIREMENTS.md`, `TESTING_SPEC.md` and relevant P09/P18 tasks. Development prerequisites map to P00/P01/P10/P18. The complete task and Issue mapping is in `../tasks/TASK_INDEX.md` and `../tasks/GITHUB_ISSUES.md`; repository-relative paths are not claimed to be published remotely.
