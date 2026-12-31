# Design System

ID: WC-DS-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: FR-PREF-001, FR-UX-001 | ADRs: ADR-017 | Tasks: P03/P04/P09
Change: Figma variables inspected; component dimensions remain subject to frame audit.

Figma collections inspected: `WearCraft Primitives` (30 variables, Base), `WearCraft Semantic` (18 variables, Light/Dark), and `WearCraft Tailwind` (22 variables). Additional prototype state/session/gallery collections are interaction state, not production design tokens. Primitive colors confirm forest `#153D32`, dark forest `#0B3028`, terracotta `#B96C52`, deep terracotta `#904B34`, ivory `#F7F3EF`, sand `#E5DED5`, charcoal `#1C1C19`. Semantic names include background, surface, elevated surface, foreground, muted foreground, primary, secondary, border, ring, destructive, success, warning, and AI accent. Light/Dark modes alias primitives; app theme must never alter garment color values.

The inspected spacing scale uses 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, and 96 px. Radii are 0, 4, 6, 8, 12, 16, 24, and full. The briefing names Mulish, Instrument Sans, and Spline Sans Mono; font usage, typography ramp, shadows, borders, icon dimensions, motion, and responsive breakpoints require individual Figma verification. Pin a Tailwind major version and map Figma primitives to configuration/CSS variables before implementing utilities. Component values must reference semantic tokens where possible.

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
