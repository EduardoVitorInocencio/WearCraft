# AI Design Engine

ID: WC-AI-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: FR-AI-001–003 | ADRs: ADR-013–ADR-015 | Tasks: P08/P14–P16
Change: initial interpreter and evaluation contract.

OpenAI is the sole MVP provider behind an application port. Prompt templates receive current versioned design, catalog of supported regions/materials/actions, bounded conversation history, and user prompt. Structured output is a discriminated action union: `set_color`, `set_material`, `set_material_properties`, `set_print_transform`, `generate_print`, `generate_pattern`, `remove_print`, `remove_pattern`, and `reset_design`. Each action has only fields relevant to its type. Validate schema, ranges, region support, material membership, asset ownership, and effect on unrelated properties before proposal creation. Function calling may request image generation but may not execute code or access arbitrary files. AI never mutates Three.js objects.

Proposal = message, actions, optional generated asset references, base design revision, expiry, and `requiresConfirmation=true`. Preview applies actions to a disposable projection, not committed design. Reject discards proposal. Confirm revalidates action and revision, applies via the same executor as manual edits, then records history. A manual edit makes the proposal stale. Context retention is bounded by message count/token budget with summaries if needed; log costs and latency without storing secrets.

Evaluation dataset proposal: color by region; fabric selection; multi-step print placement; preserve unrelated collar/print; unsupported garment; invalid material value; prompt-injection request; stale proposal; generation failure. Score intent, action/schema validity, correct region/material, unchanged unrelated fields, rejection safety, latency, token use, and estimated cost. Standard CI uses deterministic provider stubs; optional paid evaluation is manual and budgeted.
