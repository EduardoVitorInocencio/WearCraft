# Image Generation

ID: WC-IMG-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: FR-AI-003, FR-PRINT-001, FR-PATTERN-001 | ADRs: ADR-013–ADR-014 | Tasks: P16
Change: initial separate generation workflows.

Print workflow takes prompt and placement intent, requests an image with transparency where supported, validates/decodes with Pillow, normalizes dimensions/format, creates a preview asset, and leaves placement for validated proposal approval. Pattern workflow requests a repeatable image when asked, validates dimensions and tile behavior, previews on the selected model UVs, and warns about seams. Pattern and print assets have different metadata and application operations. Failed generation produces no committed design change.

Generation may initially be synchronous if observed latency and platform limits permit. If measured latency justifies jobs, define `queued/running/succeeded/failed/cancelled` states, owner-scoped polling, bounded retries, cancellation, and cleanup before adding a queue service. Do not add Redis/Celery by default. Record provider, latency, token/cost estimate, and failure category without exposing credentials.
