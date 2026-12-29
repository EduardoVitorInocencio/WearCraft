# AI Capability Specification

ID: WC-AI-CAP-001 | Version: 0.1.0 | Status: PROPOSED | Updated: 2026-12-29

Related requirements: FR-AI-001–003, FR-COLOR-001, FR-MATERIAL-001–002, FR-PRINT-001, FR-PATTERN-001, FR-DESIGN-001 | ADRs: ADR-013, ADR-014, ADR-015 | Tasks: P01-T001, P07-T009, P08-T003, P14-T001 | Change: initial capability registry and action contract specification.

## 1. Purpose

This specification defines the complete AI capability registry for WearCraft. Every capability is derived from an implemented and validated manual garment customization operation. The AI assistant must operate within the capabilities and restrictions established by the garment customization engine. No AI tool is exposed whose underlying manual operation is not yet implemented, validated, tested, and human-approved.

## 2. Capability availability rule

A capability must only become available to the AI when all six conditions are met:

1. Its manual operation is implemented.
2. Its action contract is defined.
3. Its validation rules are implemented.
4. Its rendering behavior is working.
5. Its tests pass.
6. Human approval has been received.

## 3. Design action schema

Design actions are expressed as a discriminated TypeScript union. Both manual controls and AI proposals flow through the same centralized design action executor. The LLM never directly executes Three.js APIs or modifies rendering objects.

```typescript
// Base action type
type DesignAction =
  | SetColorAction
  | ResetColorAction
  | SetMaterialAction
  | ResetMaterialAction
  | SetMaterialPropertiesAction
  | SetTextureAction
  | SetTextureScaleAction
  | SetTextureRepeatAction
  | SetNormalScaleAction
  | RemoveTextureAction
  | AddPrintAction
  | ReplacePrintAction
  | SetPrintPositionAction
  | SetPrintScaleAction
  | SetPrintRotationAction
  | SetPrintVisibilityAction
  | RemovePrintAction
  | SetPatternAction
  | SetPatternRepeatAction
  | SetPatternScaleAction
  | SetPatternRotationAction
  | RemovePatternAction
  | ResetDesignAction
  | ResetRegionAction
  | ResetPropertyAction;
```

### 3.1 Color actions

```typescript
interface SetColorAction {
  type: 'set_color';
  region: 'body' | 'collar' | 'sleeves';
  color: string; // HEX format: ^#[0-9A-Fa-f]{6}$
  requiresConfirmation: boolean;
}

interface ResetColorAction {
  type: 'reset_color';
  region: 'body' | 'collar' | 'sleeves' | 'all';
  requiresConfirmation: boolean;
}
```

### 3.2 Material actions

```typescript
interface SetMaterialAction {
  type: 'set_material';
  region: 'body' | 'collar' | 'sleeves';
  materialId: string; // must be in supported catalog: cotton, ribbed-knit, piqué
  requiresConfirmation: boolean;
}

interface ResetMaterialAction {
  type: 'reset_material';
  region: 'body' | 'collar' | 'sleeves' | 'all';
  requiresConfirmation: boolean;
}

interface GetAvailableMaterialsAction {
  type: 'get_available_materials';
  requiresConfirmation: false;
}
```

### 3.3 PBR property actions

```typescript
interface SetMaterialPropertiesAction {
  type: 'set_material_properties';
  region: 'body' | 'collar' | 'sleeves';
  properties: {
    roughness?: number; // 0–1
    metalness?: number; // 0–1
    normalScale?: number; // 0–N, default 1
    opacity?: number; // 0–1
    transmission?: number; // 0–1, when technically appropriate
  };
  requiresConfirmation: boolean;
}
```

### 3.4 Texture actions

```typescript
interface SetTextureAction {
  type: 'set_texture';
  region: 'body' | 'collar' | 'sleeves';
  textureType: 'baseColor' | 'normal' | 'roughness';
  assetId: string; // must reference an existing validated asset
  requiresConfirmation: boolean;
}

interface SetTextureScaleAction {
  type: 'set_texture_scale';
  region: 'body' | 'collar' | 'sleeves';
  textureType: 'baseColor' | 'normal' | 'roughness';
  scale: number; // > 0
  requiresConfirmation: boolean;
}

interface SetTextureRepeatAction {
  type: 'set_texture_repeat';
  region: 'body' | 'collar' | 'sleeves';
  textureType: 'baseColor' | 'normal' | 'roughness';
  repeat: { u: number; v: number }; // > 0
  requiresConfirmation: boolean;
}

interface SetNormalScaleAction {
  type: 'set_normal_scale';
  region: 'body' | 'collar' | 'sleeves';
  scale: number; // >= 0
  requiresConfirmation: boolean;
}

interface RemoveTextureAction {
  type: 'remove_texture';
  region: 'body' | 'collar' | 'sleeves';
  textureType: 'baseColor' | 'normal' | 'roughness';
  requiresConfirmation: boolean;
}
```

### 3.5 Print (localized decal) actions

```typescript
interface AddPrintAction {
  type: 'add_print';
  assetId: string; // must reference a validated print asset
  position: 'front_center' | 'back_center'; // supported garment anchors only
  scale?: number; // > 0
  rotation?: number; // degrees
  visible?: boolean;
  requiresConfirmation: boolean;
}

interface ReplacePrintAction {
  type: 'replace_print';
  printId: string; // existing print reference
  assetId: string; // must reference a validated print asset
  requiresConfirmation: boolean;
}

interface SetPrintPositionAction {
  type: 'set_print_position';
  printId: string;
  position: 'front_center' | 'back_center';
  requiresConfirmation: boolean;
}

interface SetPrintScaleAction {
  type: 'set_print_scale';
  printId: string;
  scale: number; // > 0
  requiresConfirmation: boolean;
}

interface SetPrintRotationAction {
  type: 'set_print_rotation';
  printId: string;
  rotation: number; // degrees
  requiresConfirmation: boolean;
}

interface SetPrintVisibilityAction {
  type: 'set_print_visibility';
  printId: string;
  visible: boolean;
  requiresConfirmation: boolean;
}

interface RemovePrintAction {
  type: 'remove_print';
  printId: string;
  requiresConfirmation: boolean;
}
```

### 3.6 Surface pattern actions

```typescript
interface SetPatternAction {
  type: 'set_pattern';
  assetId: string; // must reference a validated pattern asset
  repeat?: { u: number; v: number };
  scale?: number; // > 0
  rotation?: number; // degrees
  requiresConfirmation: boolean;
}

interface SetPatternRepeatAction {
  type: 'set_pattern_repeat';
  repeat: { u: number; v: number };
  requiresConfirmation: boolean;
}

interface SetPatternScaleAction {
  type: 'set_pattern_scale';
  scale: number; // > 0
  requiresConfirmation: boolean;
}

interface SetPatternRotationAction {
  type: 'set_pattern_rotation';
  rotation: number; // degrees
  requiresConfirmation: boolean;
}

interface RemovePatternAction {
  type: 'remove_pattern';
  requiresConfirmation: boolean;
}
```

### 3.7 Reset actions

```typescript
interface ResetDesignAction {
  type: 'reset_design';
  requiresConfirmation: boolean;
}

interface ResetRegionAction {
  type: 'reset_region';
  region: 'body' | 'collar' | 'sleeves';
  requiresConfirmation: boolean;
}

interface ResetPropertyAction {
  type: 'reset_property';
  region: 'body' | 'collar' | 'sleeves';
  property: 'color' | 'material' | 'pbr' | 'texture' | 'print' | 'pattern';
  requiresConfirmation: boolean;
}
```

## 4. Capability registry

Each capability entry maps to a design action and records implementation and validation status.

| Capability ID | Action | Description | Supported regions | Available to AI | Requires confirmation | Related task | Tests |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-COLOR-001 | set_color | Change the base color of a supported garment region. | body, collar, sleeves | yes | yes | P07-T002 | Color unit/render tests |
| CAP-COLOR-002 | reset_color | Reset the color of a region or all regions to default. | body, collar, sleeves, all | yes | yes | P07-T002 | Color reset tests |
| CAP-MATERIAL-001 | get_available_materials | List supported fabric materials from the catalog. | n/a | yes | no | P07-T003 | Catalog tests |
| CAP-MATERIAL-002 | set_material | Apply a supported fabric material to a region. | body, collar, sleeves | yes | yes | P07-T003 | Material application tests |
| CAP-MATERIAL-003 | reset_material | Reset the material of a region or all regions to default. | body, collar, sleeves, all | yes | yes | P07-T003 | Material reset tests |
| CAP-PBR-001 | set_material_properties | Set PBR properties (roughness, metalness, normal scale, opacity, transmission). | body, collar, sleeves | yes | yes | P07-T004 | PBR bounds tests |
| CAP-TEXTURE-001 | set_texture | Apply a physical texture map to a region. | body, collar, sleeves | yes | yes | P07-T005 | Texture tests |
| CAP-TEXTURE-002 | set_texture_scale | Set texture scale for a region. | body, collar, sleeves | yes | yes | P07-T005 | Texture tests |
| CAP-TEXTURE-003 | set_texture_repeat | Set texture repetition for a region. | body, collar, sleeves | yes | yes | P07-T005 | Texture tests |
| CAP-TEXTURE-004 | set_normal_scale | Set normal map scale for a region. | body, collar, sleeves | yes | yes | P07-T005 | Normal map tests |
| CAP-TEXTURE-005 | remove_texture | Remove a texture map from a region. | body, collar, sleeves | yes | yes | P07-T005 | Texture removal tests |
| CAP-PRINT-001 | add_print | Add a localized print (front/back) from a validated asset. | body (front/back anchors) | yes | yes | P07-T006 | Print placement tests |
| CAP-PRINT-002 | replace_print | Replace an existing print's asset. | n/a | yes | yes | P07-T006 | Print replacement tests |
| CAP-PRINT-003 | set_print_position | Set print position on a supported anchor. | body (front/back anchors) | yes | yes | P07-T006 | Print transform tests |
| CAP-PRINT-004 | set_print_scale | Set print scale. | n/a | yes | yes | P07-T006 | Print transform tests |
| CAP-PRINT-005 | set_print_rotation | Set print rotation. | n/a | yes | yes | P07-T006 | Print transform tests |
| CAP-PRINT-006 | set_print_visibility | Set print visibility. | n/a | yes | yes | P07-T006 | Print visibility tests |
| CAP-PRINT-007 | remove_print | Remove a localized print. | n/a | yes | yes | P07-T006 | Print removal tests |
| CAP-PATTERN-001 | set_pattern | Apply a full-surface pattern from a validated asset. | n/a (full surface) | yes | yes | P07-T007 | Pattern tests |
| CAP-PATTERN-002 | set_pattern_repeat | Set pattern repetition. | n/a | yes | yes | P07-T007 | Pattern tests |
| CAP-PATTERN-003 | set_pattern_scale | Set pattern scale. | n/a | yes | yes | P07-T007 | Pattern tests |
| CAP-PATTERN-004 | set_pattern_rotation | Set pattern rotation. | n/a | yes | yes | P07-T007 | Pattern tests |
| CAP-PATTERN-005 | remove_pattern | Remove the surface pattern. | n/a | yes | yes | P07-T007 | Pattern removal tests |
| CAP-DESIGN-001 | reset_design | Reset the entire design to defaults. | n/a | no | yes | P07-T010 | History tests |
| CAP-DESIGN-002 | reset_region | Reset an individual region to defaults. | body, collar, sleeves | no | yes | P07-T010 | History tests |
| CAP-DESIGN-003 | reset_property | Reset an individual customization property. | body, collar, sleeves | no | yes | P07-T010 | History tests |
| CAP-DESIGN-004 | undo | Undo the last committed edit. | n/a | no | no | P07-T010 | Undo/redo tests |
| CAP-DESIGN-005 | redo | Redo the last undone edit. | n/a | no | no | P07-T010 | Undo/redo tests |

UI-only capabilities (not available to AI): reset_design, reset_region, reset_property, undo, redo. These are exposed through the editor UI but not through the AI assistant.

## 5. Parameter restrictions

| Parameter | Type | Allowed values / format | Validation rule |
| --- | --- | --- | --- |
| region | string enum | body, collar, sleeves | Must be a supported region in the garment registry |
| color | string | HEX: ^#[0-9A-Fa-f]{6}$ | Valid HEX syntax; invalid rejected without design change |
| materialId | string | cotton, ribbed-knit, piqué | Must exist in supported material catalog |
| assetId | string | existing asset ID | Must reference a validated, existing asset |
| printId | string | existing print reference | Must reference an existing print in the design |
| position | string enum | front_center, back_center | Must be a supported garment anchor |
| scale | number | > 0 | Must be positive; clamped or rejected if out of range |
| rotation | number | degrees (any) | Normalized to 0–360 |
| roughness | number | 0–1 | Must be within range |
| metalness | number | 0–1 | Must be within range |
| normalScale | number | >= 0 | Must be non-negative |
| opacity | number | 0–1 | Must be within range |
| transmission | number | 0–1 | Only when technically appropriate; otherwise hidden |

## 6. Operation availability

The following table maps each supported customization operation to its availability for manual use and AI use.

| Operation | Manual | AI | Preconditions |
| --- | --- | --- | --- |
| set_color | yes | yes | Region supported; color valid HEX |
| reset_color | yes | yes | Region supported |
| get_available_materials | yes | yes | Catalog loaded |
| set_material | yes | yes | Material in catalog; region supported |
| reset_material | yes | yes | Region supported |
| set_material_properties | yes | yes | Properties within valid ranges |
| set_texture | yes | yes | Asset validated; region supported |
| set_texture_scale | yes | yes | Scale > 0; region supported |
| set_texture_repeat | yes | yes | Repeat > 0; region supported |
| set_normal_scale | yes | yes | Scale >= 0; region supported |
| remove_texture | yes | yes | Region supported |
| add_print | yes | yes | Asset validated; position supported |
| replace_print | yes | yes | Print exists; asset validated |
| set_print_position | yes | yes | Print exists; position supported |
| set_print_scale | yes | yes | Print exists; scale > 0 |
| set_print_rotation | yes | yes | Print exists |
| set_print_visibility | yes | yes | Print exists |
| remove_print | yes | yes | Print exists |
| set_pattern | yes | yes | Asset validated; UV-capable garment |
| set_pattern_repeat | yes | yes | Repeat > 0 |
| set_pattern_scale | yes | yes | Scale > 0 |
| set_pattern_rotation | yes | yes | Any degrees |
| remove_pattern | yes | yes | Pattern exists |
| reset_design | yes | no | UI-only |
| reset_region | yes | no | UI-only |
| reset_property | yes | no | UI-only |
| undo | yes | no | UI-only |
| redo | yes | no | UI-only |

## 7. Validation requirements

All design actions are validated by the centralized design action executor before state update:

1. **Schema validation**: action matches the discriminated union; only fields relevant to the action type are present.
2. **Required parameters**: all required fields for the action type are present.
3. **Garment region validation**: region is a supported region in the garment registry; absent regions are disabled with explanation.
4. **Material identifier validation**: materialId exists in the supported catalog.
5. **Asset identifier validation**: assetId references an existing, validated asset.
6. **Numeric range validation**: all numeric parameters within documented ranges.
7. **Unsupported operation rejection**: unknown action types rejected.
8. **Unspecified property preservation**: properties not mentioned in the action are preserved.
9. **Revision validation**: AI proposals must match the current design revision (stale proposals rejected).

## 8. Manual operation dependencies

Each AI capability depends on its corresponding manual customization capability:

- CAP-COLOR-* depends on P07-T001 (region system) and P07-T002 (color customization).
- CAP-MATERIAL-* depends on P07-T003 (material catalog).
- CAP-PBR-* depends on P07-T004 (PBR properties).
- CAP-TEXTURE-* depends on P07-T005 (texture customization).
- CAP-PRINT-* depends on P07-T006 (image upload and decals).
- CAP-PATTERN-* depends on P07-T007 (surface patterns).
- CAP-DESIGN-* depends on P07-T010 (undo/redo/reset).

The centralized design action executor (P07-T008) must be implemented before any AI capability can be executed.

## 9. AI-specific restrictions

The AI assistant must not:

- Generate new garment geometry.
- Modify unsupported GLB mesh structures.
- Execute arbitrary JavaScript or Python.
- Access internal rendering objects directly.
- Introduce unsupported material types (only catalog materials: cotton, ribbed-knit, piqué).
- Modify properties outside their allowed ranges.
- Reference nonexistent assets.
- Reference unsupported garment regions.
- Apply changes without user confirmation (requiresConfirmation: true).
- Modify unrelated design properties (unspecified properties are preserved).
- Bypass business validations (all actions go through the executor).
- Introduce functionality that does not exist in the approved customization engine.

If a user requests an unsupported operation, the assistant must explain the limitation and may suggest a supported alternative.

## 10. Human confirmation behavior

All design-modifying actions require user confirmation (requiresConfirmation: true). The flow is:

1. User prompt or manual control → design action proposal.
2. Proposal validated against schema and capability rules.
3. Preview shows affected regions (disposable projection, not committed design).
4. User explicitly confirms or rejects.
5. On confirmation: action revalidated, applied via executor, history recorded.
6. On rejection: proposal discarded, committed design unchanged.
7. Stale proposals: a manual edit invalidates a pending proposal; confirmation fails on revision mismatch.

UI-only operations (undo, redo, reset_design, reset_region, reset_property) do not require AI confirmation but may require user confirmation in the UI (e.g., delete).

## 11. Generative image capabilities versus design operations

### Generative image capabilities (backend, future P16)

- generate_print: creates a localized print image asset.
- generate_pattern: creates a full-surface pattern image asset.

These are asset-generation operations. They do not directly manipulate the garment. They produce image assets that are then consumed by design operations (add_print, set_pattern).

### Design customization capabilities (frontend, P07)

- add_print, set_pattern, set_color, set_material, set_texture, set_material_properties, and other approved actions.

These operations apply validated configurations and assets to the current design.

Expected workflow:

```text
User Prompt → AI Intent Interpretation → Asset Generation When Required → Design Action Proposal → Validation → User Confirmation → Design Action Executor → Updated 3D Garment
```

During frontend development (P08), image generation is simulated using predefined mock assets. The real generative image provider is implemented in backend AI Engineering phases (P16).

## 12. LangChain and LangGraph integration

The backend LangChain and LangGraph phases (P14–P15) must use the approved capability contracts in this specification as the source of available AI operations:

- The action union in Section 3 is the schema for structured LLM output.
- The capability registry in Section 4 defines which actions the assistant may propose.
- Parameter restrictions in Section 5 define validation constraints.
- Operation availability in Section 6 defines the allowlist.
- Validation requirements in Section 7 define pre-execution checks.
- Human confirmation behavior in Section 10 defines the approval graph boundaries.

Contract changes to this specification require approval and must remain traceable (requirement → capability → task → test → issue).
