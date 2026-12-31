# WearCraft Tasks

Use [ROADMAP.md](ROADMAP.md) for phase gates, [TASK_INDEX.md](TASK_INDEX.md) for every task, [DEPENDENCIES.md](DEPENDENCIES.md) for ordering and blockers, and [GITHUB_ISSUES.md](GITHUB_ISSUES.md) for remote synchronization. Each `phases/PXX_PHASE_NAME/README.md` summarizes a phase, and each `phases/PXX_PHASE_NAME/PXX-TXXX.md` owns one task definition. `SPEC.md`, detailed specs and ADRs govern requirements; phase files do not change product scope.

Statuses: TODO, IN_PROGRESS, BLOCKED, IN_REVIEW, DONE. Only human-validated work may become DONE. Issue number and URL are factual only after successful GitHub operations. Each phase uses one feature branch from `dev`; tasks retain separate IDs and Issues. Every task plans at least five meaningful semantic commits with its task and Issue references; blocked tasks receive no implementation commits. Use one task at a time; P09 approval gates P10. Existing P00 task statuses are preserved.
