# Design System

ID: WC-DS-001 | Version: 0.3.0 | Status: APPROVED | Updated: 2026-12-31
Related requirements: FR-PREF-001, FR-UX-001 | ADRs: ADR-016, ADR-017 | Tasks: P03/P04/P09
Change: P03-T001–P03-T004 completed token mapping, temporary `/dev/components` playground, accessible Radix shared controls, bilingual `common` locale/parity checks, and canonical component documentation in `docs/guides/COMPONENT_LIBRARY.md`.

Figma collections inspected: `WearCraft Primitives` (30 variables, Base), `WearCraft Semantic` (18 variables, Light/Dark), and `WearCraft Tailwind` (22 variables). Additional prototype state/session/gallery collections are interaction state, not production design tokens. Primitive colors confirm forest `#153D32`, dark forest `#0B3028`, terracotta `#B96C52`, deep terracotta `#904B34`, ivory `#F7F3EF`, sand `#E5DED5`, charcoal `#1C1C19`. Semantic names include background, surface, elevated surface, foreground, muted foreground, primary, secondary, border, ring, destructive, success, warning, and AI accent. Light/Dark modes alias primitives; app theme must never alter garment color values.

The inspected spacing scale uses 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, and 96 px. Radii are 0, 4, 6, 8, 12, 16, 24, and full. Live P03-T001 audit verified Mulish (display/headings), Instrument Sans (UI/body), and Spline Sans Mono (technical/mono), weights 400/500/600/700, type scale `xs`–`4xl` and role styles (`display-lg` through `technical-sm`), layout sizing (`touch-target` 44px, `control` 40px, `icon` 20px, `swatch` 28px, `inspector` 320px, `ai-drawer` 384px), responsive breakpoints (`sm` 640 / `md` 768 / `lg` 1024 / `xl` 1280 / `2xl` 1536), motion timings (`120ms` state-change, `150ms` controls, `220ms` panels, `300ms` dialogs, `ease-out`, honoring `prefers-reduced-motion`), and elevation shadows (`sm`/`md`/`lg`). Tailwind CSS v4 (`@tailwindcss/vite`) is pinned and mapped via `@theme inline` and CSS custom properties (`:root`, `[data-theme="dark"]`, `.dark`) in `frontend/src/styles/tokens.css`, with canonical inventory and documented derivations recorded in `design/references/FIGMA_TOKEN_AUDIT.md`. Component values must reference semantic tokens where possible.

| Component family | Responsibility and required states | Accessibility and responsive rule |
| --- | --- | --- |
| Button/IconButton | Primary, secondary, destructive, disabled, loading, hover, focus | Accessible name, visible focus, adequate touch area |
| FloatingToolDock | Select one editor tool and corresponding panel | Keyboard navigation and selection state; mobile dock stays reachable |
| QuickColorPalette/ColorPicker | Apply swatches or validated HEX/RGB; show region target | Color name/value conveyed without color alone; mobile overlay |
| ContextualInspector/MaterialControls | Only settings for active tool; basic/advanced states | Labeled controls, bounds/error text, dismiss control |
| GarmentViewport/CameraControls | Render and navigate garment | Loading/error alternatives, gesture-independent controls |
| AIAssistant/ProposalPreview | Conversation, progress, proposal, reject/confirm | Announce state changes; confirmation cannot be accidental |
| SavedDesignCard/Dialogs | List/edit/rename/delete, unsaved changes | Focus management, confirmation, empty/loading/error states |
| ExportConfiguration | Format selection and result | Explicit format, unavailable asset, progress and failure |

Shared UI primitives carry visual variants only; domain components own garment/design behavior. Audited component props, exact dimensions, composition, and variant names from canonical Figma components (`Studio Header` `26:22323`, unsaved/cancel/rename dialogs `26:15995`–`26:16021`, contextual controls `18:9023`/`18:9036`/`18:9219`, and export/gallery sections `11:389`/`11:507`/`26:15580`) are documented in [`docs/guides/COMPONENT_LIBRARY.md`](../docs/guides/COMPONENT_LIBRARY.md). Previous component variant sections (`11:649`, `11:650`) and `08 — Prototype Archive` (`3:10`) are references only, not canonical assets.
