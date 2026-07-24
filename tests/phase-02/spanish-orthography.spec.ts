import { describe, expect, it } from 'vitest';

import { shellCopyEs } from '@planner/lib/copy/es';

const KNOWN_UNACCENTED_WORDS =
  /\b(progresion|reparacion|seleccion|busqueda|invalidas|automatica|creacion|estadisticas|opcion|caracteristicas|perderan|perdera|construccion|invalidara|salvacion|epico|maximo|sombrio)\b/i;

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') {
    return [value];
  }

  if (Array.isArray(value)) {
    return value.flatMap(collectStrings);
  }

  if (value !== null && typeof value === 'object') {
    return Object.values(value).flatMap(collectStrings);
  }

  return [];
}

describe('Spanish UI copy orthography', () => {
  it('does not reintroduce the known unaccented UI words', () => {
    const offenders = collectStrings(shellCopyEs).filter((copy) =>
      KNOWN_UNACCENTED_WORDS.test(copy),
    );

    expect(offenders).toEqual([]);
  });

  it('retains representative Spanish glyphs in visible copy', () => {
    const copy = collectStrings(shellCopyEs).join(' ');

    for (const glyph of ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿']) {
      expect(copy).toContain(glyph);
    }
  });
});
