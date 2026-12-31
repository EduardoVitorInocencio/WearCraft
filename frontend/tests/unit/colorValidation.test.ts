import assert from 'node:assert/strict';
import test from 'node:test';

import {
  formatRgb,
  getContrastToneForHex,
  hexToRgb,
  isValidHexColor,
  normalizeHexColor,
  parseColorInput,
  rgbToHex,
} from '../../src/components/ui/colorValidation.ts';

test('validates and normalizes 3-digit and 6-digit HEX colors', () => {
  assert.equal(isValidHexColor('#153d32'), true);
  assert.equal(isValidHexColor('#abc'), true);
  assert.equal(isValidHexColor('153d32'), false);
  assert.equal(isValidHexColor('#12345'), false);
  assert.equal(isValidHexColor('#GGGGGG'), false);

  assert.equal(normalizeHexColor('#abc'), '#AABBCC');
  assert.equal(normalizeHexColor('  #153d32  '), '#153D32');
  assert.equal(normalizeHexColor('invalid'), null);
});

test('converts between HEX and RGB losslessly and rejects out-of-range channels', () => {
  const rgb = hexToRgb('#153D32');
  assert.deepEqual(rgb, { r: 21, g: 61, b: 50 });
  assert.equal(formatRgb(rgb!), 'rgb(21, 61, 50)');
  assert.equal(rgbToHex(rgb!), '#153D32');

  assert.equal(rgbToHex({ r: 256, g: 0, b: 0 }), null);
  assert.equal(rgbToHex({ r: -1, g: 0, b: 0 }), null);
  assert.equal(rgbToHex({ r: 12.5, g: 0, b: 0 }), null);
});

test('parseColorInput supports HEX, rgb() and numeric triples and classifies errors cleanly', () => {
  assert.deepEqual(parseColorInput('#586646'), {
    ok: true,
    hex: '#586646',
    rgb: { r: 88, g: 102, b: 70 },
  });
  assert.deepEqual(parseColorInput('rgb(26, 41, 66)'), {
    ok: true,
    hex: '#1A2942',
    rgb: { r: 26, g: 41, b: 66 },
  });
  assert.deepEqual(parseColorInput('247, 243, 239'), {
    ok: true,
    hex: '#F7F3EF',
    rgb: { r: 247, g: 243, b: 239 },
  });

  assert.deepEqual(parseColorInput('   '), { ok: false, code: 'EMPTY' });
  assert.deepEqual(parseColorInput('rgb(300, 10, 10)'), { ok: false, code: 'OUT_OF_RANGE' });
  assert.deepEqual(parseColorInput('-5, 10, 20'), { ok: false, code: 'OUT_OF_RANGE' });
  assert.deepEqual(parseColorInput('not-a-color'), { ok: false, code: 'INVALID_FORMAT' });
});

test('getContrastToneForHex chooses dark check on ivory and light check on charcoal/forest', () => {
  assert.equal(getContrastToneForHex('#F7F3EF'), 'dark');
  assert.equal(getContrastToneForHex('#1C1C19'), 'light');
  assert.equal(getContrastToneForHex('#153D32'), 'light');
});
