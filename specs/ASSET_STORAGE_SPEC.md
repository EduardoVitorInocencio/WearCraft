# Asset Storage and Lifecycle

ID: WC-ASSET-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: FR-PRINT-001, FR-PATTERN-001, FR-AI-003, FR-EXPORT-003 | ADRs: ADR-011 | Tasks: P07/P13/P16
Change: initial local storage contract.

Asset sources are user upload, generated print, and generated pattern. The frontend mock stores Blob plus metadata in IndexedDB. Backend MVP stores validated image bytes under opaque ID-derived paths below a configured local root and metadata/owner in SQLite. Supported formats are proposed PNG, JPEG, and WebP; SVG is excluded initially because active content requires extra sanitization. Confirm format, byte, pixel, and decompression limits after representative asset tests. Decode and normalize images with Pillow when appropriate, preserve transparency for prints, and assess seamlessness/UV seams for patterns.

Lifecycle: receive to temporary location → verify MIME and content → decode/normalize → assign opaque ID and owner → commit metadata and final file → serve through authorized endpoint → reference from design → detach/delete with reference policy → orphan reconciliation. Never expose filesystem paths. A storage port may later have a cloud adapter. Generated assets pending proposal approval need expiry cleanup; rejected proposals must not leave permanent design references. Failed operations clean temporary files and return stable errors.
