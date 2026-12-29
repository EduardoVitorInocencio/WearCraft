# Design Pattern Decisions

ID: WC-PATTERN-001 | Version: 0.1.0 | Status: PROPOSED | Updated: 2026-12-29
Related requirements: FR-DESIGN-001–002, FR-AI-001–002, FR-EXPORT-003 | ADRs: ADR-007–ADR-015 | Tasks: P04–P17
Change: initial pattern selection; apply only when implementation demonstrates the stated problem.

| Pattern | Problem / location / participants | Alternative, tradeoff and test |
| --- | --- | --- |
| Repository | Design/Asset/User persistence contract in application; interface and SQL implementation | Direct ORM access is simpler for basic reads but couples use cases; test with fake and SQLite implementation |
| Factory | Valid default Design from garment registry/catalog | Constructor alone may suffice; test defaults and unsupported garment |
| Strategy | PNG/JSON/ZIP export algorithms and future provider choice | Conditional dispatch is adequate for very few cases; test each format against common contract |
| Adapter | OpenAI SDK and local storage behind application ports | Direct SDK use is shorter but leaks provider types; fake adapter in tests |
| Command | Validated design actions and undo/redo | Whole snapshots may be simpler; test reversibility and redo branching |
| Specification | Composable validation only where region/material/asset rules overlap | Inline validation is preferable for a single rule; table-driven valid/invalid cases |
| Unit of Work | Design, asset link, and proposal confirmation transaction | Per-repository commit risks partial writes; rollback tests |
| Dependency Injection | Compose route use cases with repositories/providers | Global service locator hides dependencies; swap fakes in tests |
| Facade | Narrow renderer commands for feature UI | Direct Three.js calls scatter mesh assumptions; browser facade tests |

Observer behavior is supplied by React/Zustand subscriptions; do not add a custom event framework. Pattern adoption is reviewed during its phase, not mandated merely for teaching.
