# WearCraft Roadmap

ID: WC-ROADMAP-001 | Version: 0.3.29 | Status: APPROVED | Updated: 2026-12-31

P00, P01, P02, P03, P04, P05, and P06 are DONE (`P06-T001`–`P06-T008` approved), P07 is IN_PROGRESS (`P07-T001`–`P07-T005` DONE; `P07-T006` awaiting human validation), and the remaining phases (P08–P18) are TODO. The phase scope is the named deliverable; future features in `SPEC.md` remain excluded. A phase is DONE only after tests, traceability, and human approval. Automated contract, storage, mode, scaffold, design token, playground, UI primitive, locale parity, domain component, garment registry, GLB/scene facade, camera controls, studio lighting, resource disposal, mobile rendering, and Vitest suites exist for P01–P06-T007; later feature and E2E suites remain planned.

## Mandatory dependency order

UI Foundation → 3D Rendering → Manual Customization → Validated Design Actions → Mock AI Assistant → Frontend Validation.

No AI capability is available until its underlying manual customization operation is implemented, validated, tested, and human-approved.

## Backlog summary

Planning preserves three original P00 tasks and adds P00-T004 for Issue/capability reconciliation. Current completion: **P00** (4/4 DONE), **P01** (4/4 DONE), **P02** (4/4 DONE: `P02-T001`–`P02-T004`), **P03** (4/4 DONE: `P03-T001`–`P03-T004`), **P04** (4/4 DONE: `P04-T001`–`P04-T004`), **P05** (4/4 DONE: `P05-T001`–`P05-T004`). P07 is divided into internal milestones P07-A through P07-G. There are 47 canonical frontend tasks in P02–P09. Issue and milestone counts are tracked in `GITHUB_ISSUES.md`; remaining phase blockers are tracked in `DEPENDENCIES.md`.

| Phase | Tasks | Status | Phase file |
| --- | ---: | --- | --- |
| P00 | 4 | DONE | [P00](phases/P00_PROJECT_FOUNDATION_AND_SPECIFICATIONS/README.md) |
| P01 | 4 | DONE | [P01](phases/P01_API_CONTRACTS_AND_MOCK_ARCHITECTURE/README.md) |
| P02 | 4 | DONE | [P02](phases/P02_FRONTEND_SETUP_AND_DEPENDENCIES/README.md) |
| P03 | 4 | DONE | [P03](phases/P03_DESIGN_SYSTEM_AND_COMPONENT_PLAYGROUND/README.md) |
| P04 | 4 | DONE | [P04](phases/P04_REUSABLE_UI_AND_DOMAIN_COMPONENTS/README.md) |
| P05 | 4 | DONE | [P05](phases/P05_APPLICATION_SHELL_AND_SCREEN_COMPOSITION/README.md) |
| P06 | 8 | DONE | [P06](phases/P06_3D_RENDERING_ENGINE/README.md) |
| P07 | 11 | IN_PROGRESS | [P07](phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/README.md) |
| P08 | 8 | TODO | [P08](phases/P08_MOCK_AI_ASSISTANT_DESIGN_PERSISTENCE_AND_EXPORT/README.md) |
| P09 | 4 | TODO | [P09](phases/P09_FRONTEND_INTEGRATION_AND_QUALITY/README.md) |
| P10 | 4 | TODO | [P10](phases/P10_BACKEND_FOUNDATION/README.md) |
| P11 | 4 | TODO | [P11](phases/P11_AUTHENTICATION_AND_USER_MANAGEMENT/README.md) |
| P12 | 4 | TODO | [P12](phases/P12_DOMAIN_MODELING_AND_PERSISTENCE/README.md) |
| P13 | 4 | TODO | [P13](phases/P13_REST_API_AND_ASSET_MANAGEMENT/README.md) |
| P14 | 4 | TODO | [P14](phases/P14_LANGCHAIN_AND_AI_DESIGN_INTERPRETER/README.md) |
| P15 | 4 | TODO | [P15](phases/P15_LANGGRAPH_ORCHESTRATION/README.md) |
| P16 | 4 | TODO | [P16](phases/P16_GENERATIVE_IMAGE_ENGINE/README.md) |
| P17 | 4 | TODO | [P17](phases/P17_FRONTEND_AND_BACKEND_INTEGRATION/README.md) |
| P18 | 4 | TODO | [P18](phases/P18_E2E_QUALITY_DOCKER_AND_DEPLOYMENT/README.md) |

## P00 — Project Foundation & Specifications

Objective/scope: approved documentation. Prerequisites: brief and repo. Deliverables: SPEC, detailed specs, ADRs, traceability. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: link and decision review. Risk: unverified references. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P00-T001](phases/P00_PROJECT_FOUNDATION_AND_SPECIFICATIONS/P00-T001.md) | Review master and detailed specifications | DONE | None | Codex | [#1](https://github.com/EduardoVitorInocencio/WearCraft/issues/1) |
| [P00-T002](phases/P00_PROJECT_FOUNDATION_AND_SPECIFICATIONS/P00-T002.md) | Resolve reference and architecture decisions | DONE | P00-T001; asset/license and implementation-detail checks | Codex and human developer | [#2](https://github.com/EduardoVitorInocencio/WearCraft/issues/2) |
| [P00-T003](phases/P00_PROJECT_FOUNDATION_AND_SPECIFICATIONS/P00-T003.md) | Validate scaffold and scoped agent instructions | DONE | P00-T001 | Codex | [#3](https://github.com/EduardoVitorInocencio/WearCraft/issues/3) |
| [P00-T004](phases/P00_PROJECT_FOUNDATION_AND_SPECIFICATIONS/P00-T004.md) | Reconcile frontend planning and AI capability traceability | DONE | P00-T003 review evidence | Codex | [#95](https://github.com/EduardoVitorInocencio/WearCraft/issues/95) |

## P01 — API Contracts & Mock Architecture

Objective/scope: versioned contract and mocks. Prerequisites: P00 approval. Deliverables: OpenAPI, examples, mock scenarios. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: contract checks. Risk: schema drift. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P01-T001](phases/P01_API_CONTRACTS_AND_MOCK_ARCHITECTURE/P01-T001.md) | Define versioned design, garment, material and action schemas | DONE | P00-T003 | Codex | [#4](https://github.com/EduardoVitorInocencio/WearCraft/issues/4) |
| [P01-T002](phases/P01_API_CONTRACTS_AND_MOCK_ARCHITECTURE/P01-T002.md) | Complete authentication, asset, AI and error contracts | DONE | P01-T001 | Codex | [#5](https://github.com/EduardoVitorInocencio/WearCraft/issues/5) |
| [P01-T003](phases/P01_API_CONTRACTS_AND_MOCK_ARCHITECTURE/P01-T003.md) | Establish typed client and MSW contract architecture | DONE | P01-T002 | Codex | [#6](https://github.com/EduardoVitorInocencio/WearCraft/issues/6) |
| [P01-T004](phases/P01_API_CONTRACTS_AND_MOCK_ARCHITECTURE/P01-T004.md) | Specify IndexedDB and mock mode behavior | DONE | P01-T003 | Codex | [#7](https://github.com/EduardoVitorInocencio/WearCraft/issues/7) |

## P02 — Frontend Setup & Dependencies

Objective/scope: initialize Vite, React, TypeScript, Tailwind CSS, Radix UI, i18n, lint, typecheck, test, and build tooling. Prerequisites: P01 acceptance. Deliverables: scaffolded frontend workspace with quality tools and validated scoped agent instructions. Acceptance: fresh install, lint, typecheck, test, and build complete with no product feature. Risk: toolchain incompatibility. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P02-T001](phases/P02_FRONTEND_SETUP_AND_DEPENDENCIES/P02-T001.md) | Initialize Vite, React, TypeScript, and dependencies | DONE | P01-T004 | Antigravity | [#8](https://github.com/EduardoVitorInocencio/WearCraft/issues/8) |
| [P02-T002](phases/P02_FRONTEND_SETUP_AND_DEPENDENCIES/P02-T002.md) | Configure Tailwind CSS, Radix UI, and i18n foundation | DONE | P02-T001 | Antigravity | [#76](https://github.com/EduardoVitorInocencio/WearCraft/issues/76) |
| [P02-T003](phases/P02_FRONTEND_SETUP_AND_DEPENDENCIES/P02-T003.md) | Configure lint, typecheck, test, and build tooling | DONE | P02-T001 | Antigravity | [#77](https://github.com/EduardoVitorInocencio/WearCraft/issues/77) |
| [P02-T004](phases/P02_FRONTEND_SETUP_AND_DEPENDENCIES/P02-T004.md) | Validate scaffold and scoped agent instructions | DONE | P02-T003 | Antigravity | [#78](https://github.com/EduardoVitorInocencio/WearCraft/issues/78) |

## P03 — Design System & Component Playground

Objective/scope: audit Figma, map design tokens, create temporary Component Playground, build accessible shared controls, establish locale and component documentation. Prerequisites: P02 acceptance and Figma audit. Deliverables: design tokens, reusable primitives, Component Playground page (`/dev/components`), i18n setup. Acceptance: token review compares inspected Figma values and both themes; component interaction, keyboard, and accessibility checks pass; both locales render; every component is registered in `/dev/components`. Risk: unverified Figma measurements. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P03-T001](phases/P03_DESIGN_SYSTEM_AND_COMPONENT_PLAYGROUND/P03-T001.md) | Audit Figma and map design tokens | DONE | P02-T004 | Antigravity | [#9](https://github.com/EduardoVitorInocencio/WearCraft/issues/9) |
| [P03-T002](phases/P03_DESIGN_SYSTEM_AND_COMPONENT_PLAYGROUND/P03-T002.md) | Create temporary Component Playground (`/dev/components`) | DONE | P03-T001 | Antigravity | [#79](https://github.com/EduardoVitorInocencio/WearCraft/issues/79) |
| [P03-T003](phases/P03_DESIGN_SYSTEM_AND_COMPONENT_PLAYGROUND/P03-T003.md) | Build accessible shared controls | DONE | P03-T002 | Antigravity | [#10](https://github.com/EduardoVitorInocencio/WearCraft/issues/10) |
| [P03-T004](phases/P03_DESIGN_SYSTEM_AND_COMPONENT_PLAYGROUND/P03-T004.md) | Establish locale and component documentation | DONE | P03-T003 | Antigravity | [#11](https://github.com/EduardoVitorInocencio/WearCraft/issues/11) |

## P04 — Reusable UI & Domain Components

Objective/scope: implement WearCraft-specific UI primitives and domain components, register each in `/dev/components`, and add a static garment placeholder for shell building. Prerequisites: P03 acceptance. Deliverables: UI primitives, WearCraft-specific components, `/dev/components` registration, static T-shirt placeholder. Acceptance: components render in light/dark modes and both locales; placeholder displays in the studio viewport; all components registered in `/dev/components`. Risk: placeholder misrepresents final rendering. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P04-T001](phases/P04_REUSABLE_UI_AND_DOMAIN_COMPONENTS/P04-T001.md) | Implement reusable UI primitives | DONE | P03-T004 | Antigravity | [#80](https://github.com/EduardoVitorInocencio/WearCraft/issues/80) |
| [P04-T002](phases/P04_REUSABLE_UI_AND_DOMAIN_COMPONENTS/P04-T002.md) | Implement WearCraft-specific components | DONE | P04-T001 | Antigravity | [#81](https://github.com/EduardoVitorInocencio/WearCraft/issues/81) |
| [P04-T003](phases/P04_REUSABLE_UI_AND_DOMAIN_COMPONENTS/P04-T003.md) | Register components in `/dev/components` page | DONE | P04-T002 | Antigravity | [#82](https://github.com/EduardoVitorInocencio/WearCraft/issues/82) |
| [P04-T004](phases/P04_REUSABLE_UI_AND_DOMAIN_COMPONENTS/P04-T004.md) | Add static garment placeholder for shell building | DONE | P04-T002 | Antigravity | [#83](https://github.com/EduardoVitorInocencio/WearCraft/issues/83) |

## P05 — Application Shell & Screen Composition

Objective/scope: compose main application screens with routes, responsive shell, dock and contextual panel navigation, editor history and save controls, mock account and preferences surfaces. Uses a static garment placeholder until the Three.js viewport replaces it. Prerequisites: P04 acceptance. Deliverables: routes, shell, navigation panels, history/save controls, mock auth surfaces. Acceptance: navigation works on desktop/tablet/mobile; only selected panel opens; essential controls reachable on mobile; unsaved-dialog navigation works; theme never alters garment colors. Risk: mobile overlay conflicts. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P05-T001](phases/P05_APPLICATION_SHELL_AND_SCREEN_COMPOSITION/P05-T001.md) | Implement routes and responsive shell | DONE | P04-T004 | Antigravity | [#12](https://github.com/EduardoVitorInocencio/WearCraft/issues/12) |
| [P05-T002](phases/P05_APPLICATION_SHELL_AND_SCREEN_COMPOSITION/P05-T002.md) | Build dock and contextual panel navigation | DONE | P05-T001 | Antigravity | [#13](https://github.com/EduardoVitorInocencio/WearCraft/issues/13) |
| [P05-T003](phases/P05_APPLICATION_SHELL_AND_SCREEN_COMPOSITION/P05-T003.md) | Add editor history and save controls | DONE | P05-T002 | Antigravity | [#14](https://github.com/EduardoVitorInocencio/WearCraft/issues/14) |
| [P05-T004](phases/P05_APPLICATION_SHELL_AND_SCREEN_COMPOSITION/P05-T004.md) | Create mock account and preferences surfaces | DONE | P05-T003 | Antigravity | [#15](https://github.com/EduardoVitorInocencio/WearCraft/issues/15) |

## P06 — 3D Rendering Engine

Objective/scope: implement the real-time Three.js rendering engine after the UI foundation and before garment customization. Deliverables: Three.js/R3F/Drei dependencies, licensed T-shirt GLB loading, garment registry, scene, camera (rotation, zoom, front/back views, reset), studio lighting, shadows, loading states, unsupported WebGL handling, rendering error handling, resource disposal, mobile rendering validation, connection to studio layout. Prerequisites: P05 acceptance and licensed T-shirt asset. Acceptance: functional interactive T-Shirt viewport in the studio layout; loading/error/unsupported states visible; no stale resources on mount/change cycles; mobile rendering validated. Risk: GLB license, mesh regions, UV quality. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P06-T001](phases/P06_3D_RENDERING_ENGINE/P06-T001.md) | Validate licensed T-shirt asset and registry contract | DONE | P05-T004; licensed T-shirt asset | Antigravity | [#16](https://github.com/EduardoVitorInocencio/WearCraft/issues/16) |
| [P06-T002](phases/P06_3D_RENDERING_ENGINE/P06-T002.md) | Install Three.js, React Three Fiber, and React Three Drei | DONE | P06-T001 | Antigravity | [#85](https://github.com/EduardoVitorInocencio/WearCraft/issues/85) |
| [P06-T003](phases/P06_3D_RENDERING_ENGINE/P06-T003.md) | Implement scene and GLB loading facade | DONE | P06-T002 | Antigravity | [#17](https://github.com/EduardoVitorInocencio/WearCraft/issues/17) |
| [P06-T004](phases/P06_3D_RENDERING_ENGINE/P06-T004.md) | Implement camera controls, rotation, zoom, front/back views, reset | DONE | P06-T003 | Antigravity | [#18](https://github.com/EduardoVitorInocencio/WearCraft/issues/18) |
| [P06-T005](phases/P06_3D_RENDERING_ENGINE/P06-T005.md) | Implement studio lighting and shadows | DONE | P06-T003 | Antigravity | [#84](https://github.com/EduardoVitorInocencio/WearCraft/issues/84) |
| [P06-T006](phases/P06_3D_RENDERING_ENGINE/P06-T006.md) | Implement loading states, error handling, unsupported WebGL, resource disposal | DONE | P06-T005 | Antigravity | [#19](https://github.com/EduardoVitorInocencio/WearCraft/issues/19) |
| [P06-T007](phases/P06_3D_RENDERING_ENGINE/P06-T007.md) | Validate mobile rendering behavior | DONE | P06-T006 | Antigravity | [#86](https://github.com/EduardoVitorInocencio/WearCraft/issues/86) |
| [P06-T008](phases/P06_3D_RENDERING_ENGINE/P06-T008.md) | Connect rendering engine to the studio layout | DONE | P06-T007 | Antigravity | [#87](https://github.com/EduardoVitorInocencio/WearCraft/issues/87) |

## P07 — Garment Customization Engine & Design Actions

Objective/scope: after validating the 3D renderer, implement manual garment customization capabilities incrementally. Each capability is implemented, tested, and connected to approved frontend controls before being exposed to AI. Divided into internal milestones: P07-A (Colors and Garment Regions), P07-B (Materials and PBR Properties), P07-C (Textures), P07-D (Image Upload and Decals), P07-E (Surface Patterns), P07-F (Design Action Executor and Capability Contracts), P07-G (Undo, Redo, and Validation). Prerequisites: P06 acceptance. Acceptance: each customization capability has implemented manual operation, action contract, validation rules, working rendering behavior, passing tests, and human approval before AI availability. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Milestone | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- | --- |
| [P07-T001](phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/P07-A_COLORS_AND_GARMENT_REGIONS/P07-T001.md) | Implement garment region system and stable region identifiers | P07-A | DONE | P06-T008 | Antigravity | [#88](https://github.com/EduardoVitorInocencio/WearCraft/issues/88) |
| [P07-T002](phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/P07-A_COLORS_AND_GARMENT_REGIONS/P07-T002.md) | Implement base and region color customization (set_color, reset_color) | P07-A | DONE | P07-T001 | Antigravity | [#21](https://github.com/EduardoVitorInocencio/WearCraft/issues/21) |
| [P07-T003](phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/P07-B_MATERIALS_AND_PBR_PROPERTIES/P07-T003.md) | Implement fabric material catalog and PBR application (get_available_materials, set_material, reset_material) | P07-B | DONE | P07-T002 | Antigravity | [#22](https://github.com/EduardoVitorInocencio/WearCraft/issues/22) |
| [P07-T004](phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/P07-B_MATERIALS_AND_PBR_PROPERTIES/P07-T004.md) | Implement PBR property customization (set_material_properties) | P07-B | DONE | P07-T003 | Antigravity | [#23](https://github.com/EduardoVitorInocencio/WearCraft/issues/23) |
| [P07-T005](phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/P07-C_TEXTURES/P07-T005.md) | Implement physical texture customization (set_texture, set_texture_scale, set_texture_repeat, set_normal_scale, remove_texture) | P07-C | DONE | P07-T004 | Antigravity | [#89](https://github.com/EduardoVitorInocencio/WearCraft/issues/89) |
| [P07-T006](phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/P07-D_IMAGE_UPLOAD_AND_DECALS/P07-T006.md) | Implement image upload and localized decal rendering (add_print, replace_print, set_print_position, set_print_scale, set_print_rotation, set_print_visibility, remove_print) | P07-D | DONE | P07-T005 | Antigravity | [#24](https://github.com/EduardoVitorInocencio/WearCraft/issues/24) |
| [P07-T007](phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/P07-E_SURFACE_PATTERNS/P07-T007.md) | Implement surface pattern customization (set_pattern, set_pattern_repeat, set_pattern_scale, set_pattern_rotation, remove_pattern) | P07-E | DONE | P07-T006 | Antigravity | [#26](https://github.com/EduardoVitorInocencio/WearCraft/issues/26) |
| [P07-T008](phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/P07-F_DESIGN_ACTION_EXECUTOR_AND_CAPABILITY_CONTRACTS/P07-T008.md) | Implement and validate the centralized design action executor | P07-F | DONE | P07-T007 | Antigravity | [#20](https://github.com/EduardoVitorInocencio/WearCraft/issues/20) |
| [P07-T009](phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/P07-F_DESIGN_ACTION_EXECUTOR_AND_CAPABILITY_CONTRACTS/P07-T009.md) | Define the complete design action registry and capability contracts | P07-F | TODO | P07-T008 | Antigravity | [#90](https://github.com/EduardoVitorInocencio/WearCraft/issues/90) |
| [P07-T010](phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/P07-G_UNDO_REDO_AND_VALIDATION/P07-T010.md) | Implement undo, redo, and design reset | P07-G | TODO | P07-T008 | Antigravity | [#91](https://github.com/EduardoVitorInocencio/WearCraft/issues/91) |
| [P07-T011](phases/P07_GARMENT_CUSTOMIZATION_ENGINE_AND_DESIGN_ACTIONS/P07-G_UNDO_REDO_AND_VALIDATION/P07-T011.md) | Implement validation rules and error handling | P07-G | TODO | P07-T010 | Antigravity | [#92](https://github.com/EduardoVitorInocencio/WearCraft/issues/92) |

## P08 — Mock AI Assistant, Design Persistence & Export

Objective/scope: integrate the mocked AI assistant only after manual garment customization operations are available. Implement conversation drawer, mock AI service, structured mock responses, capability registry integration, proposal preview/confirmation, action execution, conversation history, stale proposal handling, local design repository, My Designs gallery, PNG/JSON/ZIP export. Prerequisites: P07 acceptance. Acceptance: mocked AI proposals invoke the real customization engine after user approval; design lifecycle (create, save, rename, update, duplicate, delete, reopen) works; PNG/JSON/ZIP export reconstructs the design. Risk: proposal state drift, storage quota. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P08-T001](phases/P08_MOCK_AI_ASSISTANT_DESIGN_PERSISTENCE_AND_EXPORT/P08-T001.md) | Build conversational assistant UI (drawer, prompt input, suggestions) | TODO | P07-T011 | Antigravity | [#28](https://github.com/EduardoVitorInocencio/WearCraft/issues/28) |
| [P08-T002](phases/P08_MOCK_AI_ASSISTANT_DESIGN_PERSISTENCE_AND_EXPORT/P08-T002.md) | Implement mock AI service with structured mock responses | TODO | P08-T001 | Antigravity | [#29](https://github.com/EduardoVitorInocencio/WearCraft/issues/29) |
| [P08-T003](phases/P08_MOCK_AI_ASSISTANT_DESIGN_PERSISTENCE_AND_EXPORT/P08-T003.md) | Integrate capability registry and propose validated design actions | TODO | P08-T002 | Antigravity | [#93](https://github.com/EduardoVitorInocencio/WearCraft/issues/93) |
| [P08-T004](phases/P08_MOCK_AI_ASSISTANT_DESIGN_PERSISTENCE_AND_EXPORT/P08-T004.md) | Implement proposal preview, user confirmation, rejection, and stale handling | TODO | P08-T003 | Antigravity | [#30](https://github.com/EduardoVitorInocencio/WearCraft/issues/30) |
| [P08-T005](phases/P08_MOCK_AI_ASSISTANT_DESIGN_PERSISTENCE_AND_EXPORT/P08-T005.md) | Implement action execution via the centralized design action executor | TODO | P08-T004 | Antigravity | [#94](https://github.com/EduardoVitorInocencio/WearCraft/issues/94) |
| [P08-T006](phases/P08_MOCK_AI_ASSISTANT_DESIGN_PERSISTENCE_AND_EXPORT/P08-T006.md) | Implement local design repository (create, save, rename, update, duplicate, delete, reopen) | TODO | P08-T005 | Antigravity | [#32](https://github.com/EduardoVitorInocencio/WearCraft/issues/32) |
| [P08-T007](phases/P08_MOCK_AI_ASSISTANT_DESIGN_PERSISTENCE_AND_EXPORT/P08-T007.md) | Build My Designs gallery | TODO | P08-T006 | Antigravity | [#33](https://github.com/EduardoVitorInocencio/WearCraft/issues/33) |
| [P08-T008](phases/P08_MOCK_AI_ASSISTANT_DESIGN_PERSISTENCE_AND_EXPORT/P08-T008.md) | Implement PNG, JSON, and ZIP export with manifest | TODO | P08-T007 | Antigravity | [#34](https://github.com/EduardoVitorInocencio/WearCraft/issues/34) |

## P09 — Frontend Integration & Quality

Objective/scope: validate the entire frontend. Complete desktop, tablet, and mobile interactions; audit accessibility and localization; measure rendering and asset performance; validate the complete mocked frontend milestone. Prerequisites: P08 acceptance. Acceptance: all MVP frontend journeys pass; WCAG 2.2 AA review; Playwright/WebGL suite passes; human approval gates P10. Risk: mobile/WebGL regressions. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P09-T001](phases/P09_FRONTEND_INTEGRATION_AND_QUALITY/P09-T001.md) | Complete desktop, tablet and mobile interactions | TODO | P08-T008 | Antigravity | [#36](https://github.com/EduardoVitorInocencio/WearCraft/issues/36) |
| [P09-T002](phases/P09_FRONTEND_INTEGRATION_AND_QUALITY/P09-T002.md) | Audit accessibility and localization | TODO | P09-T001 | Antigravity | [#37](https://github.com/EduardoVitorInocencio/WearCraft/issues/37) |
| [P09-T003](phases/P09_FRONTEND_INTEGRATION_AND_QUALITY/P09-T003.md) | Measure rendering and asset performance | TODO | P09-T002 | Antigravity | [#38](https://github.com/EduardoVitorInocencio/WearCraft/issues/38) |
| [P09-T004](phases/P09_FRONTEND_INTEGRATION_AND_QUALITY/P09-T004.md) | Validate complete mocked frontend milestone | TODO | P09-T003 | Antigravity | [#39](https://github.com/EduardoVitorInocencio/WearCraft/issues/39) |

## P10 — Backend Foundation

Objective/scope: modular API skeleton. Prerequisites: P09 approval. Deliverables: config, migrations, CI. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: Ruff/Mypy/Pytest. Risk: boundaries. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P10-T001](phases/P10_BACKEND_FOUNDATION/P10-T001.md) | Initialize Python workspace and quality configuration | TODO | P09-T004 | Human developer with Codex | [#40](https://github.com/EduardoVitorInocencio/WearCraft/issues/40) |
| [P10-T002](phases/P10_BACKEND_FOUNDATION/P10-T002.md) | Compose FastAPI app and settings | TODO | P10-T001 | Human developer with Codex | [#41](https://github.com/EduardoVitorInocencio/WearCraft/issues/41) |
| [P10-T003](phases/P10_BACKEND_FOUNDATION/P10-T003.md) | Add health, error mapping and logging | TODO | P10-T002 | Human developer with Codex | [#42](https://github.com/EduardoVitorInocencio/WearCraft/issues/42) |
| [P10-T004](phases/P10_BACKEND_FOUNDATION/P10-T004.md) | Verify module dependency boundaries | TODO | P10-T003 | Human developer with Codex | [#43](https://github.com/EduardoVitorInocencio/WearCraft/issues/43) |

## P11 — Authentication & User Management

Objective/scope: real identity and sessions. Prerequisites: P10 and auth ADR. Deliverables: auth use cases. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: security tests. Risk: CSRF. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P11-T001](phases/P11_AUTHENTICATION_AND_USER_MANAGEMENT/P11-T001.md) | Approve authentication ADR and identity model | BLOCKED | P10-T004 | Human developer with Codex | [#44](https://github.com/EduardoVitorInocencio/WearCraft/issues/44) |
| [P11-T002](phases/P11_AUTHENTICATION_AND_USER_MANAGEMENT/P11-T002.md) | Implement user persistence and registration | TODO | P11-T001 | Human developer with Codex | [#45](https://github.com/EduardoVitorInocencio/WearCraft/issues/45) |
| [P11-T003](phases/P11_AUTHENTICATION_AND_USER_MANAGEMENT/P11-T003.md) | Implement login, logout and current user | TODO | P11-T002 | Human developer with Codex | [#46](https://github.com/EduardoVitorInocencio/WearCraft/issues/46) |
| [P11-T004](phases/P11_AUTHENTICATION_AND_USER_MANAGEMENT/P11-T004.md) | Enforce authenticated ownership foundation | TODO | P11-T003 | Human developer with Codex | [#47](https://github.com/EduardoVitorInocencio/WearCraft/issues/47) |

## P12 — Domain Modeling & Persistence

Objective/scope: owned aggregate. Prerequisites: P11–P12. Deliverables: domain and repositories. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: repository tests. Risk: migrations. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P12-T001](phases/P12_DOMAIN_MODELING_AND_PERSISTENCE/P12-T001.md) | Model garment and material catalog | TODO | P11-T004 | Human developer with Codex | [#48](https://github.com/EduardoVitorInocencio/WearCraft/issues/48) |
| [P12-T002](phases/P12_DOMAIN_MODELING_AND_PERSISTENCE/P12-T002.md) | Implement design aggregate and value objects | TODO | P12-T001 | Human developer with Codex | [#49](https://github.com/EduardoVitorInocencio/WearCraft/issues/49) |
| [P12-T003](phases/P12_DOMAIN_MODELING_AND_PERSISTENCE/P12-T003.md) | Implement design and asset persistence schema | TODO | P12-T002 | Human developer with Codex | [#50](https://github.com/EduardoVitorInocencio/WearCraft/issues/50) |
| [P12-T004](phases/P12_DOMAIN_MODELING_AND_PERSISTENCE/P12-T004.md) | Implement repositories and transaction boundary | TODO | P12-T003 | Human developer with Codex | [#51](https://github.com/EduardoVitorInocencio/WearCraft/issues/51) |

## P13 — REST API & Asset Management

Objective/scope: contract-conformant API. Prerequisites: P11–P12. Deliverables: routes and file store. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: contract/ownership tests. Risk: file consistency. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P13-T001](phases/P13_REST_API_AND_ASSET_MANAGEMENT/P13-T001.md) | Implement catalog and design API use cases | TODO | P12-T004 | Human developer with Codex | [#52](https://github.com/EduardoVitorInocencio/WearCraft/issues/52) |
| [P13-T002](phases/P13_REST_API_AND_ASSET_MANAGEMENT/P13-T002.md) | Implement filesystem asset adapter | TODO | P13-T001 | Human developer with Codex | [#53](https://github.com/EduardoVitorInocencio/WearCraft/issues/53) |
| [P13-T003](phases/P13_REST_API_AND_ASSET_MANAGEMENT/P13-T003.md) | Implement asset upload, read and delete API | TODO | P13-T002 | Human developer with Codex | [#54](https://github.com/EduardoVitorInocencio/WearCraft/issues/54) |
| [P13-T004](phases/P13_REST_API_AND_ASSET_MANAGEMENT/P13-T004.md) | Close contract compatibility gaps | TODO | P13-T003 | Human developer with Codex | [#55](https://github.com/EduardoVitorInocencio/WearCraft/issues/55) |

## P14 — LangChain & AI Design Interpreter

Objective/scope: validated AI actions. Prerequisites: P13. Deliverables: provider port and interpreter. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: stub evaluation. Risk: injection/cost. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P14-T001](phases/P14_LANGCHAIN_AND_AI_DESIGN_INTERPRETER/P14-T001.md) | Define provider port and structured action union | TODO | P13-T004 | Human developer with Codex | [#56](https://github.com/EduardoVitorInocencio/WearCraft/issues/56) |
| [P14-T002](phases/P14_LANGCHAIN_AND_AI_DESIGN_INTERPRETER/P14-T002.md) | Build bounded design and conversation context | TODO | P14-T001 | Human developer with Codex | [#57](https://github.com/EduardoVitorInocencio/WearCraft/issues/57) |
| [P14-T003](phases/P14_LANGCHAIN_AND_AI_DESIGN_INTERPRETER/P14-T003.md) | Implement interpretation and validation use case | TODO | P14-T002 | Human developer with Codex | [#58](https://github.com/EduardoVitorInocencio/WearCraft/issues/58) |
| [P14-T004](phases/P14_LANGCHAIN_AND_AI_DESIGN_INTERPRETER/P14-T004.md) | Measure interpreter quality and cost | TODO | P14-T003 | Human developer with Codex | [#59](https://github.com/EduardoVitorInocencio/WearCraft/issues/59) |

## P15 — LangGraph Orchestration

Objective/scope: approval graph. Prerequisites: P14. Deliverables: nodes and proposal state. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: transition tests. Risk: complexity. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P15-T001](phases/P15_LANGGRAPH_ORCHESTRATION/P15-T001.md) | Define graph state and conditional routes | TODO | P14-T004 | Human developer with Codex | [#60](https://github.com/EduardoVitorInocencio/WearCraft/issues/60) |
| [P15-T002](phases/P15_LANGGRAPH_ORCHESTRATION/P15-T002.md) | Build proposal preparation and persistence | TODO | P15-T001 | Human developer with Codex | [#61](https://github.com/EduardoVitorInocencio/WearCraft/issues/61) |
| [P15-T003](phases/P15_LANGGRAPH_ORCHESTRATION/P15-T003.md) | Implement human confirmation and rejection | TODO | P15-T002 | Human developer with Codex | [#62](https://github.com/EduardoVitorInocencio/WearCraft/issues/62) |
| [P15-T004](phases/P15_LANGGRAPH_ORCHESTRATION/P15-T004.md) | Integrate conversation lifecycle and evaluations | TODO | P15-T003 | Human developer with Codex | [#63](https://github.com/EduardoVitorInocencio/WearCraft/issues/63) |

## P16 — Generative Image Engine

Objective/scope: print/pattern generation. Prerequisites: P13–P15. Deliverables: generation and processing. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: fake-provider tests. Risk: latency/seams. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P16-T001](phases/P16_GENERATIVE_IMAGE_ENGINE/P16-T001.md) | Define image provider and validation pipeline | TODO | P15-T004 | Human developer with Codex | [#64](https://github.com/EduardoVitorInocencio/WearCraft/issues/64) |
| [P16-T002](phases/P16_GENERATIVE_IMAGE_ENGINE/P16-T002.md) | Implement localized print generation | TODO | P16-T001 | Human developer with Codex | [#65](https://github.com/EduardoVitorInocencio/WearCraft/issues/65) |
| [P16-T003](phases/P16_GENERATIVE_IMAGE_ENGINE/P16-T003.md) | Implement repeating pattern generation | TODO | P16-T002 | Human developer with Codex | [#66](https://github.com/EduardoVitorInocencio/WearCraft/issues/66) |
| [P16-T004](phases/P16_GENERATIVE_IMAGE_ENGINE/P16-T004.md) | Integrate generation status and graph flow | TODO | P16-T003 | Human developer with Codex | [#67](https://github.com/EduardoVitorInocencio/WearCraft/issues/67) |

## P17 — Frontend & Backend Integration

Objective/scope: real API mode. Prerequisites: P13–P16. Deliverables: client integration/import. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: contract/E2E. Risk: API drift. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P17-T001](phases/P17_FRONTEND_AND_BACKEND_INTEGRATION/P17-T001.md) | Enable explicit real API mode and authentication | TODO | P16-T004 | Antigravity and Human developer with Codex | [#68](https://github.com/EduardoVitorInocencio/WearCraft/issues/68) |
| [P17-T002](phases/P17_FRONTEND_AND_BACKEND_INTEGRATION/P17-T002.md) | Integrate catalog, designs and assets | TODO | P17-T001 | Antigravity and Human developer with Codex | [#69](https://github.com/EduardoVitorInocencio/WearCraft/issues/69) |
| [P17-T003](phases/P17_FRONTEND_AND_BACKEND_INTEGRATION/P17-T003.md) | Integrate AI proposal and image services | TODO | P17-T002 | Antigravity and Human developer with Codex | [#70](https://github.com/EduardoVitorInocencio/WearCraft/issues/70) |
| [P17-T004](phases/P17_FRONTEND_AND_BACKEND_INTEGRATION/P17-T004.md) | Import local drafts and run contract E2E | BLOCKED | P17-T003 | Antigravity and Human developer with Codex | [#71](https://github.com/EduardoVitorInocencio/WearCraft/issues/71) |

## P18 — E2E Quality, Docker & Deployment

Objective/scope: full-stack release candidate. Prerequisites: P17. Deliverables: Compose, CI, runbook. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: full quality suite. Risk: operations. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

| Task | Title | Status | Dependency | Responsible | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| [P18-T001](phases/P18_E2E_QUALITY_DOCKER_AND_DEPLOYMENT/P18-T001.md) | Prepare local full-stack containers and volumes | TODO | P17-T004 | Human developer with Codex and Antigravity | [#72](https://github.com/EduardoVitorInocencio/WearCraft/issues/72) |
| [P18-T002](phases/P18_E2E_QUALITY_DOCKER_AND_DEPLOYMENT/P18-T002.md) | Establish CI quality gates | TODO | P18-T001 | Human developer with Codex and Antigravity | [#73](https://github.com/EduardoVitorInocencio/WearCraft/issues/73) |
| [P18-T003](phases/P18_E2E_QUALITY_DOCKER_AND_DEPLOYMENT/P18-T003.md) | Complete security, performance and AI evaluation | TODO | P18-T002 | Human developer with Codex and Antigravity | [#74](https://github.com/EduardoVitorInocencio/WearCraft/issues/74) |
| [P18-T004](phases/P18_E2E_QUALITY_DOCKER_AND_DEPLOYMENT/P18-T004.md) | Write release runbook and obtain final acceptance | TODO | P18-T003 | Human developer with Codex and Antigravity | [#75](https://github.com/EduardoVitorInocencio/WearCraft/issues/75) |

## Phase renumbering summary (P01–P09)

| Old phase | Old title | New phase | New title | Change |
| --- | --- | --- | --- | --- |
| P01 | API Contracts & Mock Architecture | P01 | API Contracts & Mock Architecture | Unchanged |
| P02 | Design System & Component Library | P02 | Frontend Setup & Dependencies | Split: setup extracted |
| P02 | Design System & Component Library | P03 | Design System & Component Playground | Renumbered; added Component Playground |
| P03 | Application Shell & Navigation | P05 | Application Shell & Screen Composition | Renumbered; shell and static placeholder precede rendering |
| P04 | 3D Rendering Engine | P06 | 3D Rendering Engine | Renumbered; expanded task set |
| P05 | Material & Texture Engine | P07-A…P07-G | Garment Customization Engine & Design Actions | Renumbered; expanded into 7 milestones |
| P06 | Print & Pattern Customization | P07-A…P07-G | Garment Customization Engine & Design Actions | Merged into P07 |
| P07 | AI Assistant Mock | P08 | Mock AI Assistant, Design Persistence & Export | Renumbered; merged with P08 |
| P08 | My Designs & Export | P08 | Mock AI Assistant, Design Persistence & Export | Merged into P08 |
| P09 | Responsive Frontend & Quality | P09 | Frontend Integration & Quality | Renumbered; scope clarified |

GitHub issue numbers are preserved; no existing issue is duplicated or closed. New tasks reference existing issues where the work is the same, and new issues are created only for genuinely new tasks.
