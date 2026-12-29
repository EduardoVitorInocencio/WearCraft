# WearCraft Roadmap

ID: WC-ROADMAP-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29

Every phase is TODO except P00, which is IN_REVIEW. The phase scope is the named deliverable; future features in `SPEC.md` remain excluded. A phase is DONE only after tests, traceability, and human approval. Tests below are plans; no suite exists yet.

## Backlog summary

Planning preserves three P00 tasks (two IN_REVIEW, one BLOCKED) and adds four implementation tasks to each P01–P18 phase. Total: 75 tasks. No implementation task is DONE. Issue and milestone counts are tracked in `GITHUB_ISSUES.md`; pending decisions remain blockers.

| Phase | Tasks | Phase file |
| --- | ---: | --- |
| P00 | 3 | [P00](phases/P00_PROJECT_FOUNDATION_AND_SPECIFICATIONS/README.md) |
| P01 | 4 | [P01](phases/P01_API_CONTRACTS_AND_MOCK_ARCHITECTURE/README.md) |
| P02 | 4 | [P02](phases/P02_DESIGN_SYSTEM_AND_COMPONENT_LIBRARY/README.md) |
| P03 | 4 | [P03](phases/P03_APPLICATION_SHELL_AND_NAVIGATION/README.md) |
| P04 | 4 | [P04](phases/P04_3D_RENDERING_ENGINE/README.md) |
| P05 | 4 | [P05](phases/P05_MATERIAL_AND_TEXTURE_ENGINE/README.md) |
| P06 | 4 | [P06](phases/P06_PRINT_AND_PATTERN_CUSTOMIZATION/README.md) |
| P07 | 4 | [P07](phases/P07_AI_ASSISTANT_MOCK/README.md) |
| P08 | 4 | [P08](phases/P08_MY_DESIGNS_AND_EXPORT/README.md) |
| P09 | 4 | [P09](phases/P09_RESPONSIVE_FRONTEND_AND_QUALITY/README.md) |
| P10 | 4 | [P10](phases/P10_BACKEND_FOUNDATION/README.md) |
| P11 | 4 | [P11](phases/P11_AUTHENTICATION_AND_USER_MANAGEMENT/README.md) |
| P12 | 4 | [P12](phases/P12_DOMAIN_MODELING_AND_PERSISTENCE/README.md) |
| P13 | 4 | [P13](phases/P13_REST_API_AND_ASSET_MANAGEMENT/README.md) |
| P14 | 4 | [P14](phases/P14_LANGCHAIN_AND_AI_DESIGN_INTERPRETER/README.md) |
| P15 | 4 | [P15](phases/P15_LANGGRAPH_ORCHESTRATION/README.md) |
| P16 | 4 | [P16](phases/P16_GENERATIVE_IMAGE_ENGINE/README.md) |
| P17 | 4 | [P17](phases/P17_FRONTEND_AND_BACKEND_INTEGRATION/README.md) |
| P18 | 4 | [P18](phases/P18_E2E_QUALITY_DOCKER_AND_DEPLOYMENT/README.md) |

## P00 — Project Foundation & Specifications

Objective/scope: approved documentation. Prerequisites: brief and repo. Deliverables: SPEC, detailed specs, ADRs, traceability. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: link and decision review. Risk: unverified references. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P01 — API Contracts & Mock Architecture

Objective/scope: versioned contract and mocks. Prerequisites: P00 approval. Deliverables: OpenAPI, examples, mock scenarios. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: contract checks. Risk: schema drift. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P02 — Design System & Component Library

Objective/scope: reusable tokens and primitives. Prerequisites: P01 and Figma audit. Deliverables: theme tokens and components. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: component review. Risk: dimensions. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P03 — Application Shell & Navigation

Objective/scope: responsive shell. Prerequisites: P02. Deliverables: routes and preferences. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: keyboard/viewport tests. Risk: mobile overlays. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P04 — 3D Rendering Engine

Objective/scope: usable T-shirt viewport. Prerequisites: P03 and licensed asset. Deliverables: registry, camera, lighting. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: WebGL smoke tests. Risk: asset quality. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P05 — Material & Texture Engine

Objective/scope: region/color/PBR editing. Prerequisites: P04. Deliverables: action executor and materials. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: store/render tests. Risk: UV conflicts. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P06 — Print & Pattern Customization

Objective/scope: independent decal and pattern editing. Prerequisites: P04–P05. Deliverables: uploads and transforms. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: upload/browser tests. Risk: UV seams. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P07 — AI Assistant Mock

Objective/scope: previewable AI proposals. Prerequisites: P05. Deliverables: mock conversation and approval. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: proposal tests. Risk: action ambiguity. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P08 — My Designs & Export

Objective/scope: local lifecycle and exports. Prerequisites: P05–P07. Deliverables: gallery, PNG/JSON/ZIP. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: reconstruction E2E. Risk: quota. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P09 — Responsive Frontend & Quality

Objective/scope: formal frontend gate. Prerequisites: P02–P08. Deliverables: accessible responsive app. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: Playwright/WebGL suite. Risk: mobile performance. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P10 — Backend Foundation

Objective/scope: modular API skeleton. Prerequisites: P09 approval. Deliverables: config, migrations, CI. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: Ruff/Mypy/Pytest. Risk: boundaries. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P11 — Authentication & User Management

Objective/scope: real identity and sessions. Prerequisites: P10 and auth ADR. Deliverables: auth use cases. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: security tests. Risk: CSRF. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P12 — Domain Modeling & Persistence

Objective/scope: owned aggregate. Prerequisites: P10–P11. Deliverables: domain and repositories. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: repository tests. Risk: migrations. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P13 — REST API & Asset Management

Objective/scope: contract-conformant API. Prerequisites: P11–P12. Deliverables: routes and file store. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: contract/ownership tests. Risk: file consistency. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P14 — LangChain & AI Design Interpreter

Objective/scope: validated AI actions. Prerequisites: P13. Deliverables: provider port and interpreter. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: stub evaluation. Risk: injection/cost. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P15 — LangGraph Orchestration

Objective/scope: approval graph. Prerequisites: P14. Deliverables: nodes and proposal state. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: transition tests. Risk: complexity. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P16 — Generative Image Engine

Objective/scope: print/pattern generation. Prerequisites: P13–P15. Deliverables: generation and processing. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: fake-provider tests. Risk: latency/seams. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P17 — Frontend & Backend Integration

Objective/scope: real API mode. Prerequisites: P13–P16. Deliverables: client integration/import. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: contract/E2E. Risk: API drift. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.

## P18 — E2E Quality, Docker & Deployment

Objective/scope: full-stack release candidate. Prerequisites: P17. Deliverables: Compose, CI, runbook. Acceptance: linked requirements in `../specs/FUNCTIONAL_REQUIREMENTS.md` are satisfied. Tests: full quality suite. Risk: operations. Definition of Done: checks pass, documentation and traceability are updated, and the human approves. Work proceeds one task at a time.
