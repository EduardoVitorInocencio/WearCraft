# Agent Instruction Synchronization

Status: IN_REVIEW | Updated: 2026-12-29

`AGENTS.md` is the canonical text at each scope. The corresponding `GEMINI.md` is an exact mirror so Gemini and Antigravity receive equivalent rules without a second independent policy source. Root applies everywhere; `frontend/` and `backend/` extend it. Agents must explicitly read both root and applicable scoped instructions because nested-file discovery varies across tools.

When changing instructions: edit the relevant `AGENTS.md`; copy it to the same-scope `GEMINI.md`; compare bytes with `scripts/check-agent-instructions.ps1`; review the change against `SPEC.md`, current ADRs and task workflow. Update all three scopes only if the rule is truly repository-wide. Do not hand-edit one mirror independently. Preserve human-approved requirements; mark unresolved decisions as pending.

```powershell
Copy-Item AGENTS.md GEMINI.md
Copy-Item frontend/AGENTS.md frontend/GEMINI.md
Copy-Item backend/AGENTS.md backend/GEMINI.md
./scripts/check-agent-instructions.ps1
```
