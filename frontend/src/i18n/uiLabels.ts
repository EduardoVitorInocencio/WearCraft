import type { TFunction } from 'i18next';

import type { ColorPickerLabels } from '../components/ui/ColorPicker.tsx';

/**
 * Maps translated `common` namespace keys into typed `ColorPickerLabels` props
 * so shared controls remain free of direct i18next coupling while supporting full `en`/`pt-BR` copy.
 */
export function getColorPickerLabels(t: TFunction<'common'>): ColorPickerLabels {
  return {
    paletteLabel: t('colorPicker.paletteLabel'),
    inputLabel: t('colorPicker.inputLabel'),
    inputPlaceholder: t('colorPicker.inputPlaceholder'),
    nativePickerLabel: t('colorPicker.nativePickerLabel'),
    applyLabel: t('colorPicker.applyLabel'),
    customColorName: t('colorPicker.customColorName'),
    errors: {
      EMPTY: t('colorPicker.errors.EMPTY'),
      INVALID_FORMAT: t('colorPicker.errors.INVALID_FORMAT'),
      OUT_OF_RANGE: t('colorPicker.errors.OUT_OF_RANGE'),
    },
  };
}
