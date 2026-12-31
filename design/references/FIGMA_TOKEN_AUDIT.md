# WearCraft Figma Design Token Audit

ID: WC-DS-AUDIT-001 | Task: P03-T001 | Issue: [#9](https://github.com/EduardoVitorInocencio/WearCraft/issues/9) | Updated: 2026-12-31

## 1. Audited Figma Source and Canonical Boundary

- **Official Figma File**: [WearCraft (`sVORBVqngWbcoMSmAMQgQO`)](https://www.figma.com/design/sVORBVqngWbcoMSmAMQgQO/WearCraft?node-id=0-1)
- **Target CSS Framework**: Tailwind CSS v4 (`@tailwindcss/vite` + `@theme inline` + CSS custom properties)
- **Exported Token Source**: [`design/tokens/wearcraft.tokens.json`](../tokens/wearcraft.tokens.json)
- **Frontend Implementation**: [`frontend/src/styles/tokens.css`](../../frontend/src/styles/tokens.css) and [`frontend/src/styles/tokens.ts`](../../frontend/src/styles/tokens.ts)

### Page & Section Authority

| Figma Node | Name | Classification | Usage in WearCraft |
| --- | --- | --- | --- |
| `3:5` | `03 — Design Guide & Components` | **Canonical** | Primitives (`5:5`), Semantic modes (`5:85`), Scale / Tailwind CSS (`5:143`), Source HTML overrides (`11:628`), Canonical components (`11:10`), Studio controls (`14:41`, `18:2415`, `18:8023`, `26:15580`–`26:22323`) |
| `3:8` | `04 — Medium-Fidelity \| Desktop & Mobile` | **Canonical** | Desktop/mobile layout structure, breakpoints, contextual panels |
| `3:11` | `09 — Developer Handoff` | **Canonical** | Component specs, responsive viewports (`7:1533`), accessibility (`7:1537`), token export proposal (`7:1549`), motion rules (`7:1556`) |
| `3:10` | `08 — Prototype Archive (previous version)` | **Excluded (Historical)** | Historical reference only — never used as a token or component approval source |
| `11:649` | `02 · Previous component variants (reference)` | **Excluded (Reference only)** | Previous variants kept for visual history only |
| `11:650` | `03 · Previous composite library (reference)` | **Excluded (Reference only)** | Previous composite library kept for visual history only |

---

## 2. Primitive Color Inventory (`WearCraft Primitives`, node `5:5` & `11:634`)

| Token Path | CSS Variable | Hex | Figma Node | Role |
| --- | --- | --- | --- | --- |
| `primitive.brand.forest.900` | `--brand-forest-900` | `#153D32` | `5:9` | Primary brand action (light) |
| `primitive.brand.forest.950` | `--brand-forest-950` | `#0B3028` | `5:12` | Primary hover / pressed (light) |
| `primitive.brand.terracotta.500` | `--brand-terracotta-500` | `#B96C52` | `5:15` | Brand accent / warm garment swatch |
| `primitive.brand.terracotta.700` | `--brand-terracotta-700` | `#904B34` | `5:18` | Accessible AI accent (light) |
| `primitive.neutral.ivory` | `--neutral-ivory` | `#F7F3EF` | `5:21` | App canvas background (light) |
| `primitive.neutral.sand` | `--neutral-sand` | `#E5DED5` | `5:24` | Secondary surface / high container (light) |
| `primitive.neutral.white` | `--neutral-white` | `#FFFFFF` | `5:27` | Primary card/panel surface & on-primary (light) |
| `primitive.neutral.charcoal` | `--neutral-charcoal` | `#1C1C19` | `5:30` | Primary text (light) |
| `primitive.neutral.muted` | `--neutral-muted` | `#605E5B` | `5:33` | Muted secondary text (light) |
| `primitive.neutral.border` | `--neutral-border` | `#E6E2DE` | `5:36` | Default border (light) |
| `primitive.lightSurface.lowest` | `--light-surface-lowest` | `#FFFFFF` | `11:634` | Lowest surface tier (light) |
| `primitive.lightSurface.low` | `--light-surface-low` | `#FEFCFA` | `11:634` | Low elevated card tier (light) |
| `primitive.lightSurface.container` | `--light-surface-container` | `#F4F0EC` | `11:634` | Inset container tier (light) |
| `primitive.lightSurface.high` | `--light-surface-high` | `#E5DED5` | `11:634` | High emphasis container tier (light) |
| `primitive.feedback.error` | `--feedback-error` | `#BA1A1A` | `5:45` | Destructive / error (light) |
| `primitive.feedback.success` | `--feedback-success` | `#28774F` | `5:48` | Success (light) |
| `primitive.feedback.warning` | `--feedback-warning` | `#925615` | `5:51` | Warning (light) |
| `primitive.dark.background` | `--dark-background` | `#161D1A` | `5:54` | App canvas background (dark) |
| `primitive.dark.surface` | `--dark-surface` | `#222B26` | `5:57` | Primary card/panel surface (dark) |
| `primitive.dark.elevated` | `--dark-elevated` | `#2C3932` | `5:60` | Elevated panel & secondary surface (dark) |
| `primitive.dark.foreground` | `--dark-foreground` | `#F7F3EF` | `5:63` | Primary text (dark) |
| `primitive.dark.muted` | `--dark-muted` | `#C3CDC5` | `5:66` | Muted text (dark) |
| `primitive.dark.border` | `--dark-border` | `#48574D` | `5:69` | Default border (dark) |
| `primitive.dark.primary` | `--dark-primary` | `#A8D0B9` | `5:72` | Primary action (dark) |
| `primitive.dark.accent` | `--dark-accent` | `#E7A78F` | `5:75` | Accessible AI accent (dark) |
| `primitive.dark.error` | `--dark-error` | `#FFB4AA` | `5:78` | Destructive / error (dark) |
| `primitive.dark.success` | `--dark-success` | `#8BDBAD` | `5:81` | Success (dark) |
| `primitive.dark.warning` | `--dark-warning` | `#F1C17A` | `5:84` | Warning (dark) |

### Theme-Independent Garment Swatches

Garment color swatches are intentionally defined only on `:root` and **must never be overridden** by `[data-theme="dark"]` or `.dark` (`FR-PREF-001`, node `7:1548`):

| Token Path | CSS Variable | Hex | Source |
| --- | --- | --- | --- |
| `primitive.swatch.olive` | `--swatch-olive` | `#586646` | Figma `swatch/olive` (`5:39`) |
| `primitive.swatch.navy` | `--swatch-navy` | `#1A2942` | Figma `swatch/navy` (`5:42`) |
| `primitive.swatch.ivory` | `--swatch-ivory` | `#F7F3EF` | References `neutral/ivory` (`5:21`) |
| `primitive.swatch.charcoal` | `--swatch-charcoal` | `#1C1C19` | References `neutral/charcoal` (`5:30`) |
| `primitive.swatch.forest` | `--swatch-forest` | `#153D32` | References `brand/forest/900` (`5:9`) |
| `primitive.swatch.terracotta` | `--swatch-terracotta` | `#B96C52` | References `brand/terracotta/500` (`5:15`) |

---

## 3. Semantic Mode Mapping (`WearCraft Semantic`, node `5:85`)

Light mode applies by default on `:root` (and `[data-theme="light"]`). Dark mode activates via `[data-theme="dark"]` (with `.dark` supported as a synchronized utility alias).

| Semantic Role | CSS Variable | Tailwind v4 Utility Example | Light Alias (Hex) | Dark Alias (Hex) |
| --- | --- | --- | --- | --- |
| `background` | `--background` | `bg-background` | `neutral/ivory` (`#F7F3EF`) | `dark/background` (`#161D1A`) |
| `surface` | `--surface` | `bg-surface` | `neutral/white` (`#FFFFFF`) | `dark/surface` (`#222B26`) |
| `surface-elevated` | `--surface-elevated` | `bg-surface-elevated` | `neutral/white` (`#FFFFFF`) | `dark/elevated` (`#2C3932`) |
| `surface-lowest` | `--surface-lowest` | `bg-surface-lowest` | `lightSurface/lowest` (`#FFFFFF`) | `dark/background` (`#161D1A`) |
| `surface-low` | `--surface-low` | `bg-surface-low` | `lightSurface/low` (`#FEFCFA`) | `dark/surfaceLow` (`#1C2420`)* |
| `surface-container` | `--surface-container` | `bg-surface-container` | `lightSurface/container` (`#F4F0EC`) | `dark/surface` (`#222B26`) |
| `surface-high` | `--surface-high` | `bg-surface-high` | `lightSurface/high` (`#E5DED5`) | `dark/elevated` (`#2C3932`) |
| `foreground` | `--foreground` | `text-foreground` | `neutral/charcoal` (`#1C1C19`) | `dark/foreground` (`#F7F3EF`) |
| `foreground-muted` | `--foreground-muted` | `text-foreground-muted` | `neutral/muted` (`#605E5B`) | `dark/muted` (`#C3CDC5`) |
| `primary` | `--primary` | `bg-primary`, `text-primary` | `brand/forest/900` (`#153D32`) | `dark/primary` (`#A8D0B9`) |
| `primary-hover` | `--primary-hover` | `hover:bg-primary-hover` | `brand/forest/950` (`#0B3028`) | `dark/primaryHover` (`#BEE0CC`)* |
| `on-primary` | `--on-primary` | `text-on-primary` | `neutral/white` (`#FFFFFF`) | `dark/background` (`#161D1A`) |
| `secondary` | `--secondary` | `bg-secondary` | `neutral/sand` (`#E5DED5`) | `dark/elevated` (`#2C3932`) |
| `border` | `--border` | `border-border` | `neutral/border` (`#E6E2DE`) | `dark/border` (`#48574D`) |
| `ring` | `--ring` | `ring-ring` | `brand/forest/900` (`#153D32`) | `dark/primary` (`#A8D0B9`) |
| `destructive` | `--destructive` | `bg-destructive`, `text-destructive` | `feedback/error` (`#BA1A1A`) | `dark/error` (`#FFB4AA`) |
| `on-destructive` | `--on-destructive` | `text-on-destructive` | `neutral/white` (`#FFFFFF`) | `dark/background` (`#161D1A`) |
| `success` | `--success` | `text-success` | `feedback/success` (`#28774F`) | `dark/success` (`#8BDBAD`) |
| `warning` | `--warning` | `text-warning` | `feedback/warning` (`#925615`) | `dark/warning` (`#F1C17A`) |
| `ai-accent` | `--ai-accent` | `text-ai-accent`, `bg-ai-accent` | `brand/terracotta/700` (`#904B34`) | `dark/accent` (`#E7A78F`) |

### Documented Derivations & Clarifications

1. **`dark/surfaceLow` (`#1C2420`)**: Figma HTML overrides (`11:634`) specify a 4-tier light surface hierarchy (`#FFFFFF`, `#FEFCFA`, `#F4F0EC`, `#E5DED5`). To keep the 4-tier semantic surface contract symmetrical in dark mode without inventing an arbitrary hue, `#1C2420` sits midway between audited `dark/background` (`#161D1A`) and `dark/surface` (`#222B26`).
2. **`dark/primaryHover` (`#BEE0CC`)**: Light mode pairs `brand/forest/900` (`#153D32`) with `brand/forest/950` (`#0B3028`) for hover/active states. Dark mode defines `dark/primary` (`#A8D0B9`) without a separate hover variable; `#BEE0CC` is a lightened sage tint maintaining >11:1 contrast against `dark/background` (`#161D1A`).
3. **`on-destructive`**: Derived from existing audited primitives (`neutral/white` in light, `dark/background` in dark) so solid destructive buttons satisfy WCAG AA contrast (`>= 4.5:1`) in both modes.
4. **Elevation Shadows (`shadow-sm`, `shadow-md`, `shadow-lg`)**: Handoff frames (`7:1503`, `7:1527`) reference Tailwind `shadow-sm` (cards) and `shadow-lg` (floating inspectors/panels). Shadow values are tinted with audited charcoal (`rgb(28 28 25 / ...)`) in light mode and deeper neutral opacity in dark mode.

---

## 4. Typography, Scale, Radii, Sizing, Breakpoints & Motion

### Typography (`5:143`, `11:636`–`11:648`)

- **Display / Headings (`--font-display`)**: `"Mulish", system-ui, -apple-system, sans-serif`
- **Body / UI (`--font-sans`)**: `"Instrument Sans", system-ui, -apple-system, sans-serif`
- **Technical / Monospace (`--font-mono`)**: `"Spline Sans Mono", ui-monospace, SFMono-Regular, monospace`
- **Weights**: Regular `400`, Medium `500`, Semibold `600`, Bold `700`
- **Type Scale (`5:145`–`5:152`)**: `xs` `12/16`, `sm` `14/20`, `base` `16/24`, `lg` `18/28`, `xl` `20/28`, `2xl` `24/32`, `3xl` `30/36`, `4xl` `36/40`
- **Editorial Role Styles (`11:637`–`11:648`)**:
  - `display-lg`: Mulish 700, `36px / 44px`
  - `display-lg-mobile`: Mulish 700, `28px / 34px`
  - `headline-lg`: Mulish 700, `24px / 30px`
  - `headline-md`: Mulish 700, `18px / 24px`
  - `title-md`: Instrument Sans 600, `15px / 20px`
  - `title-sm`: Instrument Sans 600, `13px / 18px`
  - `body-md`: Instrument Sans 400, `14px / 20px`
  - `body-sm`: Instrument Sans 400, `12px / 16px`
  - `label-lg`: Instrument Sans 600, `14px / 18px`
  - `label-md`: Instrument Sans 500, `12px / 16px`
  - `label-sm`: Instrument Sans 500, `12px / 14px`
  - `mono-sm`: Spline Sans Mono 500, `12px / 16px`
  - `technical-sm`: Spline Sans Mono 400, `14px / 20px`

### Spacing & Layout Sizing (`5:153`, `5:156`, `11:632`–`11:633`)

- **Spacing Scale (px)**: `0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96`
- **Semantic Gutters**: `gutter-xs: 4px`, `gutter-sm: 8px`, `gutter-md: 12px`, `gutter-lg: 16px`, `gutter-xl: 24px`, `panel-pad: 20px`, `studio-edge: 24px`
- **Control & Surface Dimensions**: `touch-target: 44px`, `control: 40px`, `icon: 20px`, `nav-pill: 44px`, `swatch: 28px`, `inspector: 320px`, `ai-drawer: 384px`, `tool-dock: 58px`, `swatch-rail: 50px`

### Border Radii (`5:154`, `11:631`)

- **Base Scale (px)**: `0` (`none`), `4` (`xs`), `6` (`sm`), `8` (`md`), `12` (`lg`), `16` (`xl`), `24` (`2xl`), `9999` (`full`)
- **Semantic Aliases**: `control: 8px`, `card: 12px`, `panel: 16px`, `sheet: 24px`, `pill: 9999px`

### Responsive Breakpoints & Reference Viewports (`5:155`, `7:1535`–`7:1536`)

- **Breakpoints**: `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`, `2xl: 1536px`
- **Reference Viewports**: `390×844` (mobile), `768×1024` (tablet), `1280×900` / `1440×900` (desktop), `1920×1080` (wide desktop)

### Motion & Accessibility (`7:1539`, `7:1556`, `11:635`)

- **Durations**: `120ms` (`state-change`), `150ms` (`control`), `220ms` (`panel`, within `200–250ms`), `300ms` (`dialog`)
- **Easing**: `ease-out` (`cubic-bezier(0, 0, 0.2, 1)`)
- **Accessibility**: `focus-visible` 2px ring using `var(--ring)` with 2px offset; minimum `44px` touch target on mobile controls; `prefers-reduced-motion: reduce` collapses animation/transition durations.
- **WCAG AA Contrast**: All primary/body/muted/feedback foreground-background pairs are verified at `>= 4.5:1` in automated tests (`frontend/tests/unit/designTokens.test.ts`).

---

## 5. Canonical Component Dimensions & MVP Scope Audit (`3:5`, `3:8`, `3:11`)

Verified canonical symbol measurements from `03 — Design Guide & Components` (`11:10`) and `04 — Medium-Fidelity | Desktop & Mobile` (`3:8`) to unblock P03-T003 and P04:

| Component / Surface | Figma Node | Audited Dimensions | Notes / MVP Constraint |
| --- | --- | --- | --- |
| Main Navigation Pill | `11:34` | `264 × 44 px` | Rounded pill (`9999px`), active item pill `30 px` inner height |
| Header Icon Button | `11:50`–`11:58` | `40 × 40 px` | Desktop `40px` (`--size-control`); mobile touch target `>= 44px` |
| Floating Tool Dock | `11:104` | `58 × 315 px` (desktop vertical) | `40px` tool buttons inside `p-2 gap-2 rounded-full`; horizontal with `>= 44px` touch targets on mobile (`7:1508`) |
| Quick Swatch Rail | `11:158` | `50 × 311 px` | `28px` garment swatch buttons (`--size-swatch`); colors invariant across app theme |
| Contextual Inspector (Desktop) | `11:252`, `7:1503` | `320 px` width (`w-80`) | `p-5 gap-4 rounded-sheet border shadow-lg` |
| Contextual Inspector (Mobile) | `18:9399`, `18:9400` | `358 × 462 px` (partial), `358 × 568 px` (expanded) | Rendered as overlay/bottom sheet within `390 × 844` viewport |
| AI Assistant Drawer | `7:1511`, `11:633` | `384 px` width (`w-96 max-w-full`) | `p-4 gap-3 rounded-sheet`; states `idle → interpreting → generating → preview → applied / error` |
| Studio AI Trigger Button | `11:364` | `168 × 40 px` | Bottom floating trigger (never top-header AI prompt) |
| SavedDesignCard | `11:389`, `7:1527` | `368 × 419 px` | `rounded-card p-4 shadow-sm flex flex-col gap-3` |
| Export Configuration Panel | `11:507`, `7:1531` | `400 × 486 px` (`max-w-lg`) | MVP supports PNG / JSON / ZIP; GLB & PDF cards in Figma are future references only |

### Non-MVP Figma Elements Recorded as Excluded

- **Other garment cards (`11:414` Tank, `11:439` Long sleeve)**: visual placeholders only; only the predefined T-shirt (`tshirt`) is enabled in the MVP (`SPEC.md §3`).
- **`Caimento` (`15:2752`, `15:3000` — `Oversized` / `Slim` fit actions)**: out of MVP scope because geometry variants and physical cloth simulation are excluded (`UX_SPEC.md`, `SPEC.md §3`).
- **Export GLB (`11:525`) / PDF (`11:534`) options**: out of MVP scope; MVP exports PNG, JSON, and ZIP (`FR-EXPORT-001`–`003`).

