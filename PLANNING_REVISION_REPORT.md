# WearCraft Frontend Planning Revision — Final Report

**Date:** 2026-12-29 | **Status:** Planning complete — awaiting human approval | **No implementation started**

## 1. Previous and Revised Phase Mappings

| Old Phase | Old Title | New Phase | New Title | Change |
| --- | --- | --- | --- | --- |
| P01 | API Contracts & Mock Architecture | P01 | API Contracts & Mock Architecture | Unchanged |
| P02 | Design System & Component Library | P02 | Frontend Setup & Dependencies | Split: setup extracted from old P02 |
| P02 | Design System & Component Library | P03 | Design System & Component Playground | Renumbered P02→P03; added Component Playground |
| P03 | Application Shell & Navigation | P05 | Application Shell & Screen Composition | Renumbered P03→P05; rendering moved before shell |
| P04 | 3D Rendering Engine | P06 | 3D Rendering Engine | Renumbered P04→P06; expanded task set (4→8 tasks) |
| P05 | Material & Texture Engine | P07-A…P07-G | Garment Customization Engine & Design Actions | Renumbered P05→P07; expanded into 7 milestones |
| P06 | Print & Pattern Customization | P07-A…P07-G | Garment Customization Engine & Design Actions | Merged into P07 |
| P07 | AI Assistant Mock | P08 | Mock AI Assistant, Design Persistence & Export | Renumbered P07→P08; merged with old P08 |
| P08 | My Designs & Export | P08 | Mock AI Assistant, Design Persistence & Export | Merged into P08 |
| P09 | Responsive Frontend & Quality | P09 | Frontend Integration & Quality | Renumbered P09→P09; scope clarified |

**Mandatory dependency order (verified):**
UI Foundation (P02–P05) → 3D Rendering (P06) → Manual Customization (P07) → Validated Design Actions (P07-F) → Mock AI Assistant (P08) → Frontend Validation (P09).

## 2. Updated Development Dependencies

Frontend (P02–P06):
- Vite, React, React DOM, TypeScript (strict)
- Tailwind CSS (major version pinned before token mapping)
- Radix UI primitives
- i18next (pt-BR, en)
- ESLint, Prettier, Vitest
- Three.js, React Three Fiber, React Three Drei
- Zustand (serializable design state)
- MSW, IndexedDB (mock stage)
- React Router (if approved)
- ZIP library (only after evaluation, P08)

Backend (P10+): unchanged — Python, uv, FastAPI, Pydantic, SQLAlchemy, Alembic, SQLite, Ruff, Mypy, Pytest.

No new dependencies added beyond those already in SPEC.md Section 5.

## 3. Created and Modified Markdown Files

### New files created (45 task files + 8 phase READMEs + 1 spec)

**Phase READMEs (8):**
- `tasks/phases/P02_FRONTEND_SETUP_AND_DEPENDENCIES/README.md`
- `tasks/phases/P03_DESIGN_SYSTEM_AND_COMPONENT_PLAYGROUND/README.md`
- `tasks/phases/P04_REUSABLE_UI_AND_DOMAIN_COMPONENTS/README.md`
- `tasks/phases/P05_APPLICATION_SHELL_AND_SCREEN_COMPOSITION/README.md`
- `tasks/phases/P06_3D_RENDERING_ENGINE/README.md`
- `tasks/phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/README.md`
- `tasks/phases/P08_MOCK_AI_ASSISTANT_DESIGN_PERSISTENCE_AND_EXPORT/README.md`
- `tasks/phases/P09_FRONTEND_INTEGRATION_AND_QUALITY/README.md`

**Task files (37 new):**
- P02: P02-T001 through P02-T004 (4)
- P03: P03-T001 through P03-T004 (4)
- P04: P04-T001 through P04-T004 (4)
- P05: P05-T001 through P05-T004 (4)
- P06: P06-T001 through P06-T008 (8)
- P07: P07-T001 through P07-T011 across milestones P07-A…P07-G (11)
- P08: P08-T001 through P08-T008 (8)
- P09: P09-T001 through P09-T004 (4)

**New specification:**
- `specs/AI_CAPABILITIES_SPEC.md` — capability registry, action contracts, parameter restrictions, AI boundaries, LangChain/LangGraph integration

**Modified files (7):**
- `tasks/ROADMAP.md` — revised phase structure with renumbering summary
- `tasks/TASK_INDEX.md` — updated task mapping with old→new phase references
- `tasks/DEPENDENCIES.md` — updated dependency chain with mandatory order
- `tasks/GITHUB_ISSUES.md` — updated issue mapping with phase renumbering table
- `specs/RENDERING_ENGINE_SPEC.md` — task reference P04–P06 → P06–P09
- `specs/AI_ENGINE_SPEC.md` — task reference P07 → P08
- `specs/FRONTEND_SPEC.md` — clarified P07-F owns design action executor
- `specs/MOCK_API_SPEC.md` — task reference P07 → P08
- `specs/TRACEABILITY_MATRIX.md` — updated requirement→task mapping + AI capability traceability matrix
- `contracts/openapi.yaml` — added DesignAction and Capability schemas; refined Proposal.actions

**Preserved as historical reference (not modified):**
- `tasks/phases/P02_DESIGN_SYSTEM_AND_COMPONENT_LIBRARY/`
- `tasks/phases/P03_APPLICATION_SHELL_AND_NAVIGATION/`
- `tasks/phases/P04_3D_RENDERING_ENGINE/`
- `tasks/phases/P05_MATERIAL_AND_TEXTURE_ENGINE/`
- `tasks/phases/P06_PRINT_AND_PATTERN_CUSTOMIZATION/`
- `tasks/phases/P07_AI_ASSISTANT_MOCK/`
- `tasks/phases/P08_MY_DESIGNS_AND_EXPORT/`

## 4. Updated GitHub Issues

**32 issues received planning update comments** (#8 through #39), documenting old→new task ID and phase mapping. All issues remain open; none closed or duplicated. Existing issue numbers preserved.

GitHub issue count: 75 total (#1–#75), all open, none reused.

## 5. Garment Customization Capabilities

### P07-A — Colors and Garment Regions
- Stable region identifiers: body, collar, sleeves (mapped via garment registry)
- Base color and independent region colors
- Predefined color palette + custom color picker + HEX/RGB input
- Immediate rendering updates, reset to default
- Actions: set_color, reset_color

### P07-B — Materials and PBR Properties
- Material catalog: Cotton, Ribbed knit, Piqué
- Material preview, selection, application by region, reset
- PBR: Roughness, Metalness, Normal scale, Opacity, Transmission (when appropriate)
- Valid numeric ranges, material-specific defaults
- Actions: get_available_materials, set_material, reset_material, set_material_properties

### P07-C — Textures
- Base color maps, normal maps, roughness maps
- Texture scale, repetition, replacement, removal, intensity
- Physical textures independent from patterns and prints
- Actions: set_texture, set_texture_scale, set_texture_repeat, set_normal_scale, remove_texture

### P07-D — Image Upload and Decals
- Image upload, validation, preview, supported formats (PNG/JPEG/WebP)
- Localized decal rendering: front print, back print
- Print position, scale, rotation, visibility, replacement, removal
- Actions: add_print, replace_print, set_print_position, set_print_scale, set_print_rotation, set_print_visibility, remove_print

### P07-E — Surface Patterns
- Pattern selection, upload, full-surface UV mapping
- Pattern repetition, scaling, rotation, replacement, removal
- Patterns separate from localized decals
- Actions: set_pattern, set_pattern_repeat, set_pattern_scale, set_pattern_rotation, remove_pattern

### P07-F — Design Action Executor and Capability Contracts
- Centralized design action executor (Zustand store, typed actions, validation, undo/redo)
- Complete design action registry and capability contracts
- AI capability availability rule (6 preconditions)

### P07-G — Undo, Redo, and Validation
- Undo, redo, reset design, reset region, reset property
- History management with documented boundaries
- UI-only vs AI-safe history operations documented
- Validation rules and error handling

## 6. Proposed AI Capability Registry

25 capabilities documented in `specs/AI_CAPABILITIES_SPEC.md`:

**Available to AI (20):** CAP-COLOR-001/002, CAP-MATERIAL-001/002/003, CAP-PBR-001, CAP-TEXTURE-001 through 005, CAP-PRINT-001 through 007, CAP-PATTERN-001 through 005

**UI-only (5, not available to AI):** CAP-DESIGN-001 (reset_design), CAP-DESIGN-002 (reset_region), CAP-DESIGN-003 (reset_property), CAP-DESIGN-004 (undo), CAP-DESIGN-005 (redo)

Each capability defines: unique ID, action name, description, parameters, types, validation rules, allowed values, supported regions, required assets, preconditions, expected state changes, side effects, error responses, confirmation requirement, AI availability, related task, related tests.

## 7. AI Action Schemas

Defined in `specs/AI_CAPABILITIES_SPEC.md` §3 as a discriminated TypeScript union and in `contracts/openapi.yaml` as the `DesignAction` schema. Actions include: set_color, reset_color, set_material, reset_material, set_material_properties, set_texture, set_texture_scale, set_texture_repeat, set_normal_scale, remove_texture, add_print, replace_print, set_print_position, set_print_scale, set_print_rotation, set_print_visibility, remove_print, set_pattern, set_pattern_repeat, set_pattern_scale, set_pattern_rotation, remove_pattern, reset_design, reset_region, reset_property.

## 8. Risks and Unresolved Decisions

| Risk | Status |
| --- | --- |
| T-shirt GLB license, UV, region mapping unverified | P06-T001 BLOCKED; requires licensed asset |
| ADR-001 through ADR-017 PROPOSED (only ADR-018 APPROVED) | Requires human approval before binding |
| P00-T002 BLOCKED (reference/license and ADR decisions) | Blocks P01-T001 |
| Tailwind major version not yet pinned | Required before token mapping (P02-T002) |
| Mobile WebGL performance baseline not established | P06-T007 / P09-T003 |
| Anonymous-to-account draft import policy undecided | P17-T004 BLOCKED |
| Authentication mechanism undecided | P11-T001 BLOCKED |

## 9. Recommended Next Executable Task

**P00-T002 — Resolve reference and architecture decisions** (currently BLOCKED, owner: Codex and human developer, issue #2). This unblocks P01-T001 (issue #4) and the entire P01–P09 frontend chain. Requires human review of T-shirt asset license and ADR decisions.

Alternatively, once P00-T002 is resolved: **P01-T001 — Define versioned design, garment, material and action schemas** (issue #4), which establishes the contract foundation for all frontend work.

## 10. Authorization Summary

- Planning updates: complete ✅
- GitHub issue comments: 32 added ✅
- No implementation branches created ✅
- No code pushed ✅
- No issues closed ✅
- No PRs opened ✅
- Awaiting human approval before any implementation begins
