# Frontend Agent Instructions

Read root `AGENTS.md` (or its exact `GEMINI.md` mirror), `SPEC.md`, relevant frontend/UX/design/rendering/mock/API/testing specs, this scoped file, the phase task, Issue if present, and ADRs before work. This file extends root rules; it does not override approved product requirements. Antigravity leads frontend implementation after P00 authorization.

## Stack and structure

Required stack: React, TypeScript, Vite, Tailwind CSS, Radix UI primitives, Zustand, Three.js, React Three Fiber/Drei, MSW, IndexedDB. Evaluate Axios, TanStack Query, i18next, Lucide React, Vitest, React Testing Library, Playwright, ESLint, and Prettier against `SPEC.md` and ADRs before adoption; do not install them merely because they are listed. Pin the Tailwind major version before token mapping.

`src/app/` composes providers/routing; `components/ui/` holds business-independent primitives; `components/layout/` the shell; `components/shared/` cross-feature composites. `features/<feature>/` owns feature UI, hooks, services, types, and utilities when needed. `rendering/` owns scene, models, materials, textures, decals, lighting, camera, and disposal. `services/` owns API/storage clients; `store/` editor/UI state; `hooks/`, `types/`, `config/`, `utils/` cross-feature utilities; `mocks/handlers/` and `mocks/fixtures/` simulation; `i18n/` translations; `styles/` tokens. Feature-specific components stay in their feature. Add internal feature folders only when needed. Shared UI must not depend on feature business rules. Features may compose shared primitives but must not import another feature's private internals.

## Design and state

The official Figma is the visual authority. Inspect current approved frames and variables; distinguish the prototype archive. Use primitive/semantic/component tokens for colors, spacing, sizing, radii, typography and states, with light/dark modes and responsive layouts. Avoid arbitrary hardcoded values when a token exists. Use accessible Radix primitives and semantic elements. Do not redesign approved screens without justification and approval. Keep `pt-BR` and `en` messages outside components.

Zustand holds serializable global editor/design state; local state holds transient component interaction; TanStack Query, if adopted, owns asynchronous server state; IndexedDB persists local drafts/assets. Avoid duplicate sources of truth and do not serialize mutable Three.js objects. Manual and AI edits use one validated design action executor. Pending proposals, undo/redo and unsaved changes have explicit revision rules.

The rendering facade separates React visual components from model loading, scene initialization, camera, lighting, PBR materials, UV/texture mapping, decals, garment regions, screenshot capture, and resource disposal. Only T-shirt customization is active in the MVP; future garments are registry extensions, not implemented options.

MSW simulates contract-defined HTTP endpoints with JSON fixtures, local IndexedDB projects/binaries, mock auth/AI, latency and error scenarios. No mock responses in UI components. Mock and real adapters follow `contracts/openapi.yaml`; production must fail closed rather than enable mock mode.

## Code and validation

Use strict TypeScript and explicit API/domain types. Name components `PascalCase.tsx`, hooks `useThing.ts`, services/types/utilities by descriptive `camelCase.ts`, and tests alongside their unit or under `tests/` by scope. Prefer named exports for reusable modules and stable public feature entry points; avoid cross-feature deep imports. Keep components focused, handle loading/empty/success/error states, use consistent errors, and avoid unnecessary effects.

Before task review, run configured lint, typecheck, relevant Vitest/Testing Library/MSW tests, and build. Test Zustand/action rules, accessibility, responsive layouts, and critical Playwright journeys. Real WebGL and resource disposal require browser smoke tests; DOM-only tests do not establish rendering correctness. Record unavailable checks honestly and wait for human validation before DONE or another task.
