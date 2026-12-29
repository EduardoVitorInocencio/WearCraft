# WearCraft Repository Instructions

These rules apply to Codex, OpenCode, Gemini, Antigravity, and human contributors. `AGENTS.md` is the canonical instruction text; each `GEMINI.md` is its exact scope mirror. Read the root file and the applicable scoped file explicitly: agent discovery of nested files is not guaranteed. The synchronization procedure is in `docs/guides/AGENT_INSTRUCTION_SYNC.md`.

## Product and authority

WearCraft is an independent, responsive AI-powered 3D apparel customization studio and engineering learning project. The MVP uses one predefined licensed T-shirt; manual region color, fabric, PBR, print and pattern editing; previewable AI suggestions with human confirmation; local drafts followed by authenticated owned designs; PNG/JSON/ZIP export; light/dark themes; and `pt-BR`/`en`. Other garments, uploaded 3D models, physical cloth simulation, commerce, cloud storage, microservices, and Kubernetes are outside the MVP. `SPEC.md` defines the complete scope and governs product requirements.

Official sources: [WearCraft repository](https://github.com/EduardoVitorInocencio/WearCraft), [Figma design](https://www.figma.com/design/sVORBVqngWbcoMSmAMQgQO/WearCraft?node-id=0-1). The [Three.js reference project](https://github.com/EduardoVitorInocencio/project_threejs_ai) is for study only. Never modify or copy from it without license and compatibility review. Figma governs approved visual design; historical archive screens are references only.

The monorepo separates `frontend/`, `backend/`, `contracts/`, `specs/`, `tasks/`, and architecture documentation. `AGENTS.md` governs agent behavior; `SPEC.md` and detailed specs govern product and technical requirements; approved ADRs govern architectural choices. A proposed ADR is not approval. Record conflicts instead of silently replacing requirements.

## Work sequence

Before any task, read in order: (1) this root `AGENTS.md` or its mirrored `GEMINI.md`; (2) `SPEC.md`; (3) relevant `specs/` documents; (4) applicable `frontend/` or `backend/` scoped instructions; (5) `tasks/ROADMAP.md`, the short `tasks/phases/PXX_PHASE_NAME/README.md` summary, and only the active `tasks/phases/PXX_PHASE_NAME/PXX-TXXX.md` task file; (6) its related GitHub Issue; (7) relevant ADRs. Check the active branch, dependencies, current code, reference assets, and acceptance criteria.

Use Spec-Driven, Contract-First, Frontend-First, incremental development. Antigravity implements the frontend with MSW, IndexedDB, and functional 3D rendering. The complete mocked frontend is validated at P09 before backend implementation. Backend uses a Python/FastAPI modular monolith with pragmatic DDD, Clean Architecture, SOLID, and design patterns only where useful. Write readable code and meaningful automated tests. Trace requirement → specification → ADR → phase/task → acceptance test → Issue/commit/PR when those artifacts exist.

Execute one task at a time. Respect dependencies and task scope. Do not silently change approved contracts. Update the task document, specifications, ADR/diagrams when architecture changes, and traceability. Run relevant lint/type/test/build checks once configured, review acceptance criteria, and report changes and limitations. Wait for human validation before marking DONE or starting the next task. P00 is documentation/scaffolding only.

## Responsibilities and Git

Codex owns specifications, architecture, technical documentation, task planning, backend assistance, and review. Antigravity owns frontend, design system, React components, Three.js, mocks, and frontend tests when authorized. OpenCode and Gemini follow the same task scope and architecture boundaries. The human developer approves product/architecture decisions and task completion, develops/learns backend, and approves integration/publication.

Use `main` and `dev` as the permanent branches. Create one `feature/<phase-id>-<phase-name>` branch from `dev` for an authorized phase, for example `feature/p04-3d-rendering-engine`; use `release/*` and `hotfix/*` only when needed. Keep task IDs in commits and Issues, not separate task branches. Plan at least five small, meaningful English Conventional Commits for each task, each with its task ID and Issue reference. Never create empty commits to meet the count. Do not push, open PRs, create/close Issues, or publish without required human authorization. Do not mark a task DONE before human approval.

Keep secrets out of Git and the browser. Do not implement unrelated or speculative features, bypass architecture boundaries, install unnecessary dependencies, or claim incomplete work is finished. All code, comments, task descriptions, and technical documentation use English; the application UI supports Portuguese and English.
