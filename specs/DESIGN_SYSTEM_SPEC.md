# Design System

ID: WC-DS-001 | Version: 0.2.0 | Status: APPROVED | Updated: 2026-12-31
Related requirements: FR-PREF-001, FR-UX-001 | ADRs: ADR-017 | Tasks: P03/P04/P09
Change: P03-T001 live Figma audit completed (pages 3:5, 3:8, 3:11); W3C DTCG tokens exported to `design/tokens/wearcraft.tokens.json` and mapped to Tailwind CSS v4 (`frontend/src/styles/tokens.css`, `tokens.ts`).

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

Shared UI primitives carry visual variants only; domain components own garment/design behavior. Component props, exact dimensions, composition and variant names must be filled from canonical Figma components, including `Studio Header`, unsaved/cancel/rename dialogs, contextual controls, and export/gallery sections. Previous component variant sections are references, not canonical assets.
