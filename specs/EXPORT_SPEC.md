# Export Formats

ID: WC-EXP-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: FR-EXPORT-001–003 | ADRs: ADR-003 | Tasks: P08/P17
Change: initial client-first export format contract.

PNG is a canvas capture of a selected supported camera view; include explicit background option, deterministic dimensions after a measured device budget, and user-selected filename. Failure must be visible and leave design intact. JSON is a UTF-8 versioned design configuration with garment ID, revision, per-region color/material settings, pattern, localized print transforms and asset references. It contains no renderer objects, secrets, or manufacturing claims. ZIP is a portable package, proposed structure:

```text
manifest.json
design.json
assets/<opaque-id>.<validated-extension>
thumbnail.png  # optional
```

Manifest records `formatVersion`, `designSchemaVersion`, checksums, and logical asset mapping. Export rejects missing/forbidden assets rather than emitting a broken package. Import/reconstruction tests validate schema version, required files, checksums, path safety, and visible configuration. Frontend stage performs exports locally; a backend endpoint is introduced only for server-owned asset packaging or processing that cannot safely remain client-side.
