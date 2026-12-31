# Non-Functional Requirements

ID: WC-NFR-001 | Version: 0.1.1 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: all MVP FRs | ADRs: ADR-008, ADR-017 | Tasks: P02–P18
Change: initial measurable quality gates; rendering-phase reference aligned to P06. Numeric performance budgets are proposed only after baseline measurements.

| ID | Requirement and verification | Gate |
| --- | --- | --- |
| NFR-PERF-001 | Record editor load, first usable render, interaction frame times, and memory on agreed desktop and mobile devices; set budgets from baseline before P09. | P06/P09 |
| NFR-PERF-002 | Record API latency percentiles for catalog, design CRUD, and asset upload using local seeded data; agree thresholds before P18. | P13/P18 |
| NFR-RELIABILITY-001 | A failed load, upload, AI call, or export must show a recoverable state and preserve last committed design; exercise each failure. | P09/P18 |
| NFR-MAINT-001 | Domain code imports no FastAPI, SQLAlchemy, or AI SDK; dependency check and architecture review. | P10–P18 |
| NFR-EXT-001 | A second model/provider/storage adapter can be added through registry/port without editing existing domain invariants; review design, do not implement extension. | P13/P16 |
| NFR-A11Y-001 | Target WCAG 2.2 AA; run automated checks plus keyboard, screen reader, zoom, contrast, and reduced-motion manual review. | P09/P18 |
| NFR-RESP-001 | Verify editor and dialogs at Figma desktop, tablet, and mobile reference widths and safe areas, including long translated labels. | P09 |
| NFR-SEC-001 | No browser or Git secret; authenticated ownership checks on every protected resource; validate uploads, paths, and action allowlist with negative tests. | P11/P18 |
| NFR-COMPAT-001 | Define and test a browser matrix for current Chrome, Firefox, Safari, and Edge on supported desktop/mobile platforms; record unsupported WebGL behavior. | P09 |
| NFR-OBS-001 | Correlate requests and failures without logging credentials or prompts by default; verify redaction and diagnostic usefulness. | P13/P18 |
| NFR-RESOURCE-001 | Repeated model/texture change and editor unmount must dispose renderer resources; browser memory smoke test. | P09 |
| NFR-TEST-001 | CI runs deterministic unit, contract, integration, and critical E2E tests; paid AI calls are excluded. | P09/P18 |
| NFR-I18N-001 | All UI text has keys in `pt-BR` and `en`; run missing-key checks and review translated layouts. | P09 |
| NFR-DATA-001 | Save/export/import preserves supported design fields and schema version; corruption fails safely and ownership is retained. | P08/P18 |
| NFR-AI-001 | Measure AI interpretation and generation latency, token usage, and estimated cost per operation; propose budgets after provider baseline. | P14–P16 |

Baseline plan: collect representative local measurements with documented device/browser, asset size, data set, and network profile. Propose targets in an ADR or amended specification; human approval changes their status to binding. Avoid treating unmeasured numbers as commitments.
