# LangGraph Workflow

ID: WC-GRAPH-001 | Version: 0.1.0 | Status: PROPOSED | Updated: 2026-12-29
Related requirements: FR-AI-001–003 | ADRs: ADR-014–ADR-015 | Tasks: P15
Change: initial small deterministic graph.

Graph state: session/user/design IDs, base revision, bounded history, prompt, catalog capabilities, proposed actions, required generation jobs, generated asset IDs, validation errors, proposal ID/status, retry count, and terminal error. Nodes: receive/authenticate; load context; interpret structured actions; validate; detect image needs; generate images; prepare proposal; wait for user decision; revalidate revision; apply or reject; persist conversation; handle failure. Interpretation or generation may retry only bounded transient errors. Schema or permission failures do not retry. The approval wait persists proposal state and terminates request execution; a separate confirm/reject request resumes the decision path. No SQL transaction remains open while waiting or generating.

```mermaid
flowchart LR
  A[Receive] --> B[Load context] --> C[Interpret] --> D{Valid?}
  D -- no --> E[Failure]
  D -- yes --> F{Image needed?}
  F -- yes --> G[Generate asset] --> H[Prepare proposal]
  F -- no --> H
  H --> I[Wait for user]
  I -->|reject| J[Reject]
  I -->|confirm| K{Revision current?}
  K -- no --> E
  K -- yes --> L[Apply actions]
```

Tests cover every node with fakes, conditional edges, retry limits, approval and rejection, replay, stale revision, and cleanup of unused generated assets. Keep deterministic validation and apply logic outside LangGraph.
