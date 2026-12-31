# WearCraft Component Library & Localization Guide

ID: WC-COMP-DOC-001 | Task: P03-T004 | Issue: [#11](https://github.com/EduardoVitorInocencio/WearCraft/issues/11) | Updated: 2026-12-31

## 1. Authority & Scope

- **Design Tokens**: [`design/tokens/wearcraft.tokens.json`](../../design/tokens/wearcraft.tokens.json) and [`design/references/FIGMA_TOKEN_AUDIT.md`](../../design/references/FIGMA_TOKEN_AUDIT.md)
- **Official Figma Source**: [WearCraft (`sVORBVqngWbcoMSmAMQgQO`)](https://www.figma.com/design/sVORBVqngWbcoMSmAMQgQO/WearCraft?node-id=0-1) — canonical pages `03 — Design Guide & Components` (`3:5`), `04 — Medium-Fidelity | Desktop & Mobile` (`3:8`), and `09 — Developer Handoff` (`3:11`).
- **Excluded Sources**: `08 — Prototype Archive (previous version)` (`3:10`), `11:649`, and `11:650` are historical references only and must never be used to approve props, layouts, or tokens.
- **Boundary Rule**: Shared UI primitives under `frontend/src/components/ui/` carry visual variants and accessible interactions only — zero garment, design-store, or feature business logic. Domain behavior belongs to `P04-T002`+ feature/domain components.

---

## 2. Implemented Shared UI Controls (`frontend/src/components/ui/`)

All controls below are implemented in `P03-T003`, built on semantic HTML and `radix-ui` primitives (`frontend/src/components/ui/radixPrimitives.ts`), styled exclusively with P03-T001 Tailwind CSS v4 tokens, and registered in the temporary development-only Component Playground (`/dev/components`).

| Component | Module | Radix Primitive | Visual Variants / Key Props | Accessibility & Responsive Contract | Playground ID |
| --- | --- | --- | --- | --- | --- |
| `Button` | `Button.tsx` | `Slot.Root` (`asChild`) | `variant`: `primary \| secondary \| destructive \| ghost`; `size`: `sm \| md \| lg`; `loading`, `loadingLabel`, `disabled`, `asChild` | `min-h-touch-target` (44px mobile) / `min-h-control` (40px desktop), `focus-visible:ring-2`, `aria-busy` & click guard while loading, `motion-reduce:transition-none` | `primitive-button` |
| `IconButton` | `IconButton.tsx` | Semantic `<button>` | Required `'aria-label'`; `variant`: `primary \| secondary \| destructive \| ghost`; `shape`: `pill \| control`; `active`, `loading`, `disabled` | TypeScript enforces required `aria-label`; `aria-pressed` for toggle tools; `44×44px` mobile touch target (`40×40px` desktop); visible focus ring | `primitive-icon-button` |
| `QuickColorPalette` | `QuickColorPalette.tsx` | Semantic `role="group"` | `swatches`, `selectedHex`, `onSelect`, `ariaLabel`, `targetLabel`, `orientation`: `horizontal \| vertical`, `showReadout`, `disabled` | Theme-independent swatch colors; color name + normalized `#RRGGBB` in text and `aria-label`; checkmark + active ring so selection never relies on color alone | `primitive-color-controls` |
| `ColorPicker` | `ColorPicker.tsx` | `Label.Root` | `value`, `onChange`, `swatches`, `targetLabel`, `labels` (`getColorPickerLabels(t)`), `disabled` | Validates `#RGB`, `#RRGGBB`, `rgb(r, g, b)` via `parseColorInput`; inline `role="alert"` + `aria-invalid` on invalid values; never emits invalid colors; displays color name, HEX, and RGB | `primitive-color-controls` |
| `ModalDialog` | `Dialog.tsx` | `Dialog` | `open`/`defaultOpen`/`onOpenChange`, `trigger`, `title`, `description`, `closeLabel`, `footer`, `children` | Focus trap, `Escape` dismissal, backdrop overlay, accessible `Dialog.Title` & `Dialog.Description`, labeled close `IconButton` | `primitive-dialogs` |
| `ConfirmDialog` | `Dialog.tsx` | `AlertDialog` | `title`, `description`, `confirmLabel`, `cancelLabel`, `confirmVariant`: `primary \| destructive`, `onConfirm`, `onCancel`, `loading` | Requires explicit confirmation; visually separates `AlertDialog.Cancel` (`secondary`) from `AlertDialog.Action` (`destructive`/`primary`) | `primitive-dialogs` |
| `ActionDropdown` | `DropdownMenu.tsx` | `DropdownMenu` | `trigger`, `items` (`id`, `label`, `onSelect`, `tone`, `disabled`, `separatorBefore`), `menuLabel`, `align`, `sideOffset` | Full keyboard navigation (`Enter`/`Space`/`ArrowDown`/`ArrowUp`/`Esc`), `44px` mobile row height, skips disabled items | `primitive-dropdown` |
| `TextField` | `FormControls.tsx` | `Label.Root` | `label`, `helperText`, `errorText`, `disabled`, standard `<input>` attributes | Explicit `htmlFor`/`id` label association; `aria-invalid` & `aria-describedby` pointing to helper and `role="alert"` error text | `primitive-form-controls` |
| `RangeSlider` | `FormControls.tsx` | `Slider` | `label`, `value`, `min`, `max`, `step`, `onValueChange`, `formatValue`, `disabled` | `aria-labelledby` on `Slider.Thumb`, keyboard arrow adjustments, clamped `[min, max]` bounds, visible formatted value & range bounds | `primitive-form-controls` |
| `ToggleSwitch` | `FormControls.tsx` | `Switch`, `Label.Root` | `label`, `description`, `checked`, `onCheckedChange`, `disabled` | `44px` touch row, explicit label & `aria-describedby`, clear `data-[state=checked]` / `unchecked` contrast | `primitive-form-controls` |
| `PanelContainer` | `PanelContainer.tsx` | Semantic `<section>` | `presentation`: `floating \| sheet`; `size`: `inspector \| drawer \| auto`; `sheetState`: `collapsed \| partial \| expanded`; `onToggleSheetState`, `onClose`, `headerBadge`, `footer` | `aria-labelledby` region landmark, `44px` mobile sheet resize handle (`aria-expanded`), labeled dismiss `IconButton`, zero domain coupling | `primitive-panel-container` |
| `SurfaceCard` | `SurfaceCard.tsx` | Semantic `div \| article \| section` | `tone`: `elevated \| outlined \| inset`; `padding`: `none \| sm \| md \| lg`; `interactive` | Token-only surface hierarchy (`bg-surface-elevated` / `bg-surface` / `bg-surface-container`), reduced-motion transition | `primitive-surface-status` |
| `Badge` | `Badge.tsx` | Semantic `<span>` | `tone`: `neutral \| primary \| accent \| success \| warning \| destructive`; `size`: `sm \| md` | Always pairs semantic tone with readable label text (WCAG 2.2 AA) | `primitive-surface-status` |
| `StatusBanner` | `StatusBanner.tsx` | Semantic `role="status"` / `role="alert"` | `tone`: `info \| success \| warning \| error \| loading`; `title`, `description`, `action` | Announces `error`/`warning` via `role="alert"` and `info`/`success`/`loading` (`aria-busy`) via `role="status"` | `primitive-surface-status` |
| `SegmentedTabs` | `Tabs.tsx` | `Tabs` | `items` (`id`, `label`, `content?`, `disabled?`), `value`/`defaultValue`/`onValueChange`, `variant`: `pill \| underline`, `ariaLabel` | Full keyboard arrow navigation, `44px` mobile tab touch height, visible focus ring | `primitive-tabs-select` |
| `SelectField` | `Select.tsx` | `Select`, `Label.Root` | `label`, `placeholder`, `value`/`defaultValue`/`onValueChange`, `options`, `helperText`, `errorText`, `disabled` | Associated `Label.Root`, `aria-invalid`, `aria-describedby` + `role="alert"` error text, keyboard option selection | `primitive-tabs-select` |
| `PopoverPanel` | `Popover.tsx` | `Popover` | `trigger`, `title`, `closeLabel`, `showClose`, `side`, `align`, `sideOffset` | Anchored portal, `Escape` & outside-click dismissal, optional labeled close `IconButton` | `primitive-popover-tooltip` |
| `Tooltip` / `TooltipProvider` | `Tooltip.tsx` | `Tooltip` | `content`, `side`, `sideOffset`, `delayDuration` | Opens on focus and hover; supplements (never replaces) required `aria-label` on icon buttons | `primitive-popover-tooltip` |

### Composition Example (Localized `ColorPicker`)

```tsx
import { useTranslation } from 'react-i18next';
import { ColorPicker } from '@/components/ui';
import { getColorPickerLabels } from '@/i18n';

export function RegionColorPanel({ value, onChange, swatches, regionLabel }) {
  const { t } = useTranslation('common');
  return (
    <ColorPicker
      value={value}
      onChange={onChange}
      swatches={swatches}
      targetLabel={regionLabel}
      labels={getColorPickerLabels(t)}
    />
  );
}
```

---

### WearCraft Domain Components (`P04-T002`)

The components in `frontend/src/components/shared/` compose the UI controls above. Their props carry T-shirt, design, viewport, and export concepts. Callers own state changes through callbacks; the components do not load a model, persist a design, execute an AI proposal, or create export files.

| Component | Responsibility | Playground group |
| --- | --- | --- |
| `FloatingToolDock` | Single active MVP tool, arrow/Home/End keyboard movement, vertical or horizontal orientation | `wearcraft-dock-inspector` |
| `ContextualInspector`, `MaterialControls` | Active-tool panel, supported-region warning, predefined fabrics, basic and bounded advanced PBR controls | `wearcraft-dock-inspector` |
| `GarmentViewportFrame`, `AIAssistantTrigger` | Camera control and load/error/WebGL states; separately opens a future assistant drawer | `wearcraft-viewport-assistant` |
| `SavedDesignCard`, `RenameDesignDialog`, `DeleteDesignDialog`, `UnsavedChangesDialog` | Gallery states and explicit rename, deletion, and unsaved-edit decisions | `wearcraft-gallery-dialogs` |
| `ExportConfiguration` | PNG/JSON/ZIP selection, summary, unavailable assets, progress, success, and failure | `wearcraft-export` |

The development examples provide English and Portuguese labels and light/dark/split surfaces. Product routes should supply translated strings from the relevant i18next namespace when composed in later phases. The static T-shirt illustration belongs to P04-T004; the viewport frame accepts it through `children`.

P04-T004 supplies `StaticGarmentPlaceholder` as a temporary, noninteractive SVG child of `GarmentViewportFrame`. It shows a T-shirt front or back, accepts localized image and status labels, and uses fixed garment swatch tokens so app theme changes do not recolor the shirt. The development Playground has a dedicated P04-T004 entry. P05 may compose this same child in the studio shell; P06-T008 replaces it with the real viewport. The illustration is not a model preview or customization control.

## 3. Canonical Figma Component Contracts (`3:5`, `3:8`, `3:11`)

The table below documents exact audited dimensions, composition, variants, and prop contracts from canonical Figma symbols to guide `P04` and `P05` implementation without deviating from approved design or MVP scope.

### 3.1 Studio Header & Global Navigation

| Canonical Component | Figma Node(s) | Audited Dimensions | Composition & Variants | Expected Props (`P04` / `P05`) |
| --- | --- | --- | --- | --- |
| `Studio Header` | `26:22323`, `11:22`, `11:34`, `11:40`, `11:46`, `11:50`–`11:58`, `7:1513` | Header bar `1120 × 72 px`; Brand mark `176 × 66 px`; Main Nav Pill `264 × 44 px` (active pill `30 px` inner height); Icon buttons `40 × 40 px` desktop (`>= 44 px` mobile) | Floating surface container (`rounded-panel p-3 flex items-center gap-3`); left: back arrow (studio mobile/edit) or brand identity + project title; center: navigation pill (`Create`, `My Designs`); right: Theme toggle `IconButton`, Language/Profile `IconButton`, Notifications/Save action | `activeRoute`, `projectTitle`, `isDirty`, `theme`, `onThemeChange`, `locale`, `onLocaleChange`, `user`, `onSave`, `onBack` |

### 3.2 Unsaved Changes, Cancel & Rename Dialogs

| Canonical Component | Figma Node(s) | Audited Dimensions | Composition & Variants | Expected Props (`P04` / `P05`) |
| --- | --- | --- | --- | --- |
| `Unsaved Changes Dialog` | `26:15995` | `352 × 208 px` (`rounded-sheet`, `bg-surface-elevated`, `shadow-lg`) | Composed with `ConfirmDialog`: title, unsaved warning copy, `Cancel` (`secondary`) + `Discard` (`destructive`) or `Save & leave` (`primary`) | `open`, `onOpenChange`, `onDiscard`, `onSaveAndLeave`, `saving` |
| `Cancel New Design Dialog` | `26:16005` | `352 × 208 px` | Composed with `ConfirmDialog`: confirms leaving a new unsaved draft | `open`, `onOpenChange`, `onConfirmCancel`, `onKeepEditing` |
| `Cancel Edit Dialog` | `26:16013` | `352 × 208 px` | Composed with `ConfirmDialog`: confirms reverting/exiting edits on an existing saved design | `open`, `onOpenChange`, `onDiscardEdits`, `onKeepEditing` |
| `Studio Rename Dialog` | `26:16021` | `352 × 208 px` | Composed with `ModalDialog` + `TextField` + `Button`: validates non-empty project name with inline `role="alert"` | `open`, `onOpenChange`, `initialTitle`, `onSubmit`, `loading`, `error` |

### 3.3 Contextual Studio Controls & Inspectors

| Canonical Component | Figma Node(s) | Audited Dimensions | Composition & Variants | Expected Props & MVP Boundary |
| --- | --- | --- | --- | --- |
| `FloatingToolDock` | `11:104`, `11:62`–`11:82`, `7:1505` | `58 × 315 px` vertical pill desktop (`p-2 gap-2 rounded-pill`); `40 × 40 px` buttons desktop (`>= 44 px` horizontal mobile dock) | Composed with `IconButton` (`active` state). Tools: `Select/Region`, `Colors`, `Materials`, `Upload/Prints`, `Patterns`, `Lighting`, `Reset`. **MVP excludes `Caimento` (`15:2752`/`15:3000`)** | `activeTool`, `tools`, `onSelect`, `orientation` |
| `QuickSwatchRail` | `11:158` | `50 × 311 px` vertical rail; `28 px` swatches (`--size-swatch`) inside `44 px` touch buttons | Composed with `QuickColorPalette` (`orientation="vertical"`). Garment swatches never change with Light/Dark app theme | `swatches`, `selectedHex`, `targetRegion`, `onSelect` |
| `ContextualInspector` | `11:252`, `18:9023`, `18:8427`, `7:1503` | Desktop: `320 px` (`w-80 p-5 gap-4 rounded-sheet border shadow-lg`); Mobile bottom sheet (`18:9036`, `18:9399`–`18:9400`): `358 × 462 px` (partial), `358 × 568 px` (expanded) on `390 × 844`, handle bar `350 × 44 px` (`Recolhido`, `Parcial`, `Expandido`) | Only settings for active tool render: `Select` (`Default`/`Region`), `Colors` (`Default`/`Applied`), `Materials` (`Default`/`Advanced`/`Applied`, fabric cards `11:266` `278 × 82 px`: Cotton, Ribbed, Piqué), `Prints` (`Empty`/`Loading`/`Success`/`Error`/`Applied`), `Patterns` (`Default`/`Applied`), `Lighting` (`Default`/`Applied`) | `open`, `activeTool`, `region`, `sheetState`, `onClose`, `children` |
| `AngleSelector` | `11:142` | `152 × 42 px` pill | Front / Back camera preset toggle buttons (`aria-pressed`); never mutates design data | `activeAngle`, `onSelectAngle`, `onResetCamera` |
| `AIAssistantDrawer` | `18:9219`, `11:364`, `7:1509` | Trigger button `168 × 40 px` (bottom floating, never in top header); Drawer `384 px` (`w-96 max-w-full p-4 gap-3 rounded-sheet`, inner `344 px`) | 8 audited states (`18:9037`–`18:9198`): `Empty`, `Prompt filled`, `Interpreting`, `Generating`, `Preview`, `Applied`, `Cancelled`, `Error`. Requires explicit user confirmation (`FR-AI-002`) | `open`, `status`, `messages`, `pendingProposal`, `onSubmit`, `onConfirmProposal`, `onRejectProposal`, `onClose` |

### 3.4 Gallery, Export & Profile Sections

| Canonical Component | Figma Node(s) | Audited Dimensions | Composition & Variants | Expected Props & MVP Boundary |
| --- | --- | --- | --- | --- |
| `SavedDesignCard` & Gallery Actions | `11:389`, `26:15580` (`26:15581`–`26:15589`), `7:1525` | Card `368 × 419 px` (`rounded-card p-4 shadow-sm flex flex-col gap-3`); Actions trigger `44 × 44 px`; Menu items `44 px` height; Home actions `44 px` height | Thumbnail preview, title, updated timestamp, `ActionDropdown` (`Edit`, `Rename`, `Duplicate`, `Export`, destructive `Delete`). **MVP shows T-shirt designs only (`11:414` Tank and `11:439` Long sleeve are future references)** | `design`, `onEdit`, `onRename`, `onDuplicate`, `onExport`, `onDelete` |
| `ExportConfiguration` & Preview | `11:454`, `11:507`–`11:554`, `7:1529` | Preview `728 × 600 px`; Config card `400 × 486 px` (`max-w-lg rounded-sheet p-6 gap-4`); Format option rows `358 × 58–60 px`; Export CTA `358 × 44 px` | Format radio cards, material summary (`358 × 90 px`), explicit progress & failure state. **MVP exports PNG, JSON, and ZIP (`FR-EXPORT-001`–`003`); Figma GLB (`11:525`) and PDF (`11:534`) cards are excluded** | `format`, `angle`, `status`, `missingAssets`, `onFormatChange`, `onExport` |
| `Profile & Preferences` | `11:568`–`11:615` | Section cards `768 px` max width (`Identity` `106 px`, `Preferences` `140 px`, `AI notifications` `191 px`); Return button `138 × 40 px` | Composed with `ToggleSwitch`, `Button`, theme selector (`light`/`dark`), locale selector (`en`/`pt-BR`), clearly labeled mock account badge during frontend phase | `user`, `theme`, `onThemeChange`, `locale`, `onLocaleChange`, `onSignOut` |

---

## 4. Internationalization (`pt-BR` / `en`) & Missing-Key Policy (`ADR-016`)

### Namespace Architecture

All user-facing copy lives under `frontend/src/i18n/locales/{en,pt-BR}/` — never hardcoded inside components:

| Namespace | File | Owner / Population Timing |
| --- | --- | --- |
| `common` | `common.json` | Populated in `P03-T004` — app shell metadata, shared actions, preference labels, dialog close label, `ColorPicker` labels & validation errors |
| `studio` | `studio.json` | Populated in `P05`–`P07` — viewport, dock, regions, materials, textures, decals, patterns, lighting, camera |
| `ai` | `ai.json` | Populated in `P08` — conversational assistant, status messages, proposal preview, confirm/reject/stale alerts |
| `designs` | `designs.json` | Populated in `P05`/`P08` — gallery, save/rename/duplicate/delete, unsaved-changes dialogs |
| `export` | `export.json` | Populated in `P08` — PNG/JSON/ZIP configuration, progress, manifest summary, export errors |
| `account` | `account.json` | Populated in `P05`/`P11` — mock/real auth forms, session banners, profile & preferences |
| `errors` | `errors.json` | Populated across `P05`–`P09` — contract error codes, storage quota, upload limits, WebGL fallback |

### Missing-Key & Persistence Rules

- **Fallback & Logging**: Configured in [`frontend/src/i18n/config.ts`](../../frontend/src/i18n/config.ts) (`fallbackLng: 'en'`, `saveMissing: true`, custom `wearcraftMissingFallbackLogger`). Any missing key in `pt-BR` automatically falls back to English and emits a structured console warning.
- **Automated Parity Gate**: [`frontend/src/i18n/localeParity.ts`](../../frontend/src/i18n/localeParity.ts) (`checkLocaleParity`) runs in `frontend/tests/unit/i18nFoundation.test.ts` on every `npm run test:contracts`, failing if any key is missing in `pt-BR`, orphaned, or empty across any of the 7 namespaces.
- **Preference Persistence**: [`frontend/src/i18n/localePreference.ts`](../../frontend/src/i18n/localePreference.ts) resolves stored preference (`wearcraft.locale`) → browser language (`normalizeLocale`) → `'en'`, updates `document.documentElement.lang`, and degrades safely if storage is unavailable or throws.

---

## 5. Temporary Component Playground (`/dev/components`) Workflow

1. Implement business-independent shared controls under `frontend/src/components/ui/` (or WearCraft domain components in `P04`).
2. Add bilingual showcase variants (`en` & `pt-BR`) to `frontend/src/features/devPlayground/` and export them through `PLAYGROUND_ENTRIES` in `playgroundEntries.ts`.
3. Verify visually in `Light`, `Dark`, and `Compare Light & Dark` modes and in both `en` and `pt-BR` at `/dev/components` during `npm --prefix frontend run dev`.
4. Confirm `npm --prefix frontend run test` and `npm --prefix frontend run test:contracts` pass — including `validatePlaygroundRegistry(PLAYGROUND_ENTRIES)` and production build exclusion (`devPlaygroundBuild.test.ts`).

For grouped P04 showcases, `componentSources` lists each component name and its source module. The page displays this inventory above the shared interactive variant and includes both names and paths in search. `frontend/tests/unit/playgroundRegistration.spec.ts` verifies that all 19 P04-T001/T002 components are mapped exactly once and that their source files exist. The grouping keeps related interactions together while preserving a reviewable path for each component.

## 6. P05 Studio Panel Navigation

`frontend/src/components/layout/StudioShell.tsx` composes the P04 dock and inspector into one active panel state. The dock exposes Select, Colors, Materials, Prints, Patterns and Lighting. Camera, AI assistant, Save and export, and Preferences are separate shell entry points. Selecting a new entry replaces the previous panel; selecting the active entry or dismissing the inspector clears it. The mobile horizontal dock remains above the backdrop so users can switch tools with the sheet open. Escape, the close button and the backdrop dismiss the sheet and return focus to the latest trigger.

These panels contain localized scope notes only. Functional camera and lighting controls belong to P06, garment editing to P07, assistant and export to P08, save/history to P05-T003, and preferences to P05-T004. The `studio` locale namespace supplies titles and notes in English and Portuguese. `frontend/tests/unit/studioPanelNavigation.spec.tsx` verifies exclusive selection and navigation at 390, 768 and 1440 px. Browser visual geometry has not yet been independently verified.
