import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const fontsCss = readFileSync(
  new URL('../../apps/planner/src/styles/fonts.css', import.meta.url),
  'utf8',
);
const cormorantLatinCss = readFileSync(
  new URL(
    '../../node_modules/@fontsource/cormorant-garamond/400.css',
    import.meta.url,
  ),
  'utf8',
);
const spectralLatinCss = readFileSync(
  new URL(
    '../../node_modules/@fontsource/spectral/400.css',
    import.meta.url,
  ),
  'utf8',
);
const tokensCss = readFileSync(
  new URL('../../apps/planner/src/styles/tokens.css', import.meta.url),
  'utf8',
);
const appCss = readFileSync(
  new URL('../../apps/planner/src/styles/app.css', import.meta.url),
  'utf8',
);

describe('planner theme contract', () => {
  it('defines the NWN1 dark palette and font tokens', () => {
    expect(fontsCss).toContain('@fontsource/cormorant-garamond');
    expect(fontsCss).toContain('@fontsource/spectral');
    expect(tokensCss).toContain('--color-surface: #0a0a0a');
    expect(tokensCss).toContain('--color-gold: #c8a84e');
    expect(tokensCss).toContain('--color-text: #e8d5a0');
    expect(tokensCss).toContain('--font-display: "Cormorant Garamond"');
  });

  it('keeps the Spanish character range in both application fonts', () => {
    expect(cormorantLatinCss).toContain('unicode-range: U+0000-00FF');
    expect(spectralLatinCss).toContain('unicode-range: U+0000-00FF');
  });

  it('applies NWN1 frame and button classes', () => {
    expect(appCss).toContain('.planner-shell');
    expect(appCss).toContain('.nwn-frame');
    expect(appCss).toContain('.nwn-button');
    expect(appCss).toContain('.planner-layout');
  });
});
