export {
  applyBaseGarmentColor,
  COLOR_CUSTOMIZATION_REGIONS,
  DEFAULT_GARMENT_BASE_COLOR,
  executeColorAction,
  INITIAL_GARMENT_COLOR_STATE,
  PREDEFINED_GARMENT_COLOR_PALETTE,
  resolveEffectiveRegionColors,
  STRICT_HEX_COLOR_PATTERN,
  validateStrictHexColor,
  type ColorAction,
  type ColorActionErrorCode,
  type ColorActionExecutionResult,
  type GarmentColorState,
  type PredefinedColorSwatch,
} from './colorCustomization.ts';
export {
  ColorCustomizationPanel,
  type ColorCustomizationPanelProps,
  type ColorEditTarget,
} from './ColorCustomizationPanel.tsx';
export {
  applyBaseGarmentMaterial,
  CATALOG_MATERIAL_IDS,
  DEFAULT_FABRIC_MATERIAL_ID,
  executeMaterialAction,
  FABRIC_MATERIAL_CATALOG,
  getAvailableMaterials,
  getCatalogMaterial,
  INITIAL_GARMENT_MATERIAL_STATE,
  isCatalogMaterialId,
  MATERIAL_CUSTOMIZATION_REGIONS,
  resolveEffectiveRegionMaterials,
  type CatalogMaterialId,
  type FabricCatalogEntry,
  type FabricPbrPreset,
  type FabricWeaveKind,
  type GarmentMaterialState,
  type MaterialAction,
  type MaterialActionErrorCode,
  type MaterialActionExecutionResult,
} from './materialCatalog.ts';
export {
  MaterialCatalogPanel,
  type MaterialCatalogPanelProps,
  type MaterialEditTarget,
} from './MaterialCatalogPanel.tsx';
export { RegionSelectorPanel, type RegionSelectorPanelProps } from './RegionSelectorPanel.tsx';
