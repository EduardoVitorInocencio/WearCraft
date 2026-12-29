# Mock API and Local Persistence

ID: WC-MOCK-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: FR-AI-001–003, FR-DESIGN-002, FR-AUTH-001 | ADRs: ADR-003, ADR-005–ADR-006 | Tasks: P01/P07–P09/P17
Change: initial simulation contract.

MSW intercepts only contract-defined `/api/v1` requests. JSON fixtures cover users/sessions, garments, materials, sample prints/patterns, designs, conversations/proposals, export results, and explicit errors. Scenario controls simulate success, validation, 401/403, 404, 5xx, latency, offline, AI parsing failure, and delayed/failed image generation. Handlers must parse and validate requests and emit the same schema/status codes as `contracts/openapi.yaml`; contract tests run against handlers and later real API.

IndexedDB stores anonymous design JSON, thumbnails, asset blobs, and schema version under stable IDs. Local writes are transactional where the browser API permits; failed writes report quota/storage errors without claiming success. Mock auth stores only a simulated session marker and is labeled as such in development. Real production mode starts no MSW worker, does not use mock credentials, and fails closed if API configuration is missing. Switching mode changes service configuration, not feature components. Anonymous-to-account import requires explicit user action and collision/ownership rules in `DATABASE_SPEC.md`.
