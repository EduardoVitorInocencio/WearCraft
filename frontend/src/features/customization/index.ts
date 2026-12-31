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
export { RegionSelectorPanel, type RegionSelectorPanelProps } from './RegionSelectorPanel.tsx';
