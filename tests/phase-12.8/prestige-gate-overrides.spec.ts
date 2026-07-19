import { describe, it, expect } from 'vitest';
import { reachableAtLevelN } from '@rules-engine/progression/prestige-gate';
import { PRESTIGE_PREREQ_OVERRIDES } from '@planner/features/level-progression/prestige-prereq-data';

// Phase 12.8-02 (D-09) — regression snapshot.
// Fixture: Elfo + Neutral puro + Guerrero L1 advanced to L2 (BAB=2).
// No arcane caster level, no spells, no feats, no skill ranks.
// Verifies (a) 3 FAIL-OPEN classes tighten, (b) 18 existing-gated rows preserve labels.

const L2_ELFO_GUERRERO_BAB_2 = {
  level: 2,
  abilityScores: {},
  bab: 2,
  skillRanks: {},
  featIds: new Set<string>(),
  classLevels: { 'class:fighter': 1 },
  enriched: true,
  highestArcaneSpellLevel: 0,
  highestSpellLevel: 0,
  raceId: 'race:elf',
} as const;

describe('Phase 12.8-02 — prestige overrides regression snapshot (L2 Elfo Guerrero)', () => {
  describe('F5 tightening — pale-master, caballero-arcano, shadowdancer', () => {
    it('class:pale-master emits arcane-spell-level blocker (was FAIL-OPEN at UAT-2026-04-23)', () => {
      const input = {
        classRow: {
          id: 'class:pale-master',
          isBase: false,
          decodedPrereqs: PRESTIGE_PREREQ_OVERRIDES['class:pale-master'],
        },
        ...L2_ELFO_GUERRERO_BAB_2,
      };
      const result = reachableAtLevelN(input);
      expect(result.reachable).toBe(false);
      const kinds = result.blockers.map((b) => b.kind);
      expect(kinds).toContain('arcane-spell-level');
    });

    it('class:caballero-arcano emits Mago/Artífice class-level + martial feat blockers (was FAIL-OPEN at UAT-2026-04-23)', () => {
      const input = {
        classRow: {
          id: 'class:caballero-arcano',
          isBase: false,
          decodedPrereqs: PRESTIGE_PREREQ_OVERRIDES['class:caballero-arcano'],
        },
        ...L2_ELFO_GUERRERO_BAB_2,
      };
      const result = reachableAtLevelN(input);
      expect(result.reachable).toBe(false);
      const kinds = result.blockers.map((b) => b.kind);
      expect(kinds).toContain('any-class-level');
      expect(kinds).toContain('feat');
    });

    it('class:shadowdancer mirrors the current Puerta skill and feat requirements', () => {
      const input = {
        classRow: {
          id: 'class:shadowdancer',
          isBase: false,
          decodedPrereqs: PRESTIGE_PREREQ_OVERRIDES['class:shadowdancer'],
        },
        ...L2_ELFO_GUERRERO_BAB_2,
        bab: 0,
      };
      const result = reachableAtLevelN(input);
      expect(result.reachable).toBe(false);
      expect(result.blockers).toEqual([
        {
          kind: 'skill-rank',
          threshold: 10,
          label: 'Requiere 10 rangos de Esconderse',
        },
        {
          kind: 'skill-rank',
          threshold: 8,
          label: 'Requiere 8 rangos de Moverse sigilosamente',
        },
        {
          kind: 'skill-rank',
          threshold: 5,
          label: 'Requiere 5 rangos de Interpretar',
        },
        {
          kind: 'feat',
          threshold: 'feat:dodge',
          label: 'Requiere dote: Esquiva',
        },
        {
          kind: 'feat',
          threshold: 'feat:mobility',
          label: 'Requiere dote: Movilidad',
        },
      ]);
      expect(result.blockers.map((blocker) => blocker.label).join(' ')).not.toContain(
        'Equilibrio',
      );
    });
  });

  describe('Maestro de múltiples formas — lanzador compatible cerrado', () => {
    const REQUIRED_MMF_FEATS = new Set(['feat:alertness', 'feat:aguante']);

    function maestroFormasInput(classLevels: Record<string, number>) {
      return {
        classRow: {
          id: 'class:maestro-formas',
          isBase: false,
          decodedPrereqs: PRESTIGE_PREREQ_OVERRIDES['class:maestro-formas'],
        },
        ...L2_ELFO_GUERRERO_BAB_2,
        level: 7,
        featIds: REQUIRED_MMF_FEATS,
        classLevels,
      };
    }

    it.each([
      ['Mago 5', { 'class:wizard': 5 }],
      ['Druida 5', { 'class:druid': 5 }],
      ['Hechicero 6', { 'class:sorcerer': 6 }],
    ])('%s cumple el requisito de clase lanzadora', (_label, classLevels) => {
      const result = reachableAtLevelN(maestroFormasInput(classLevels));
      expect(
        result.blockers.find((b) => b.kind === 'any-class-level'),
      ).toBeUndefined();
      expect(result.reachable).toBe(true);
    });

    it.each([
      ['Hechicero 5', { 'class:sorcerer': 5 }],
      ['Bardo 8', { 'class:bard': 8 }],
      ['Clérigo 5', { 'class:cleric': 5 }],
    ])('%s no cumple el requisito de clase lanzadora', (_label, classLevels) => {
      const result = reachableAtLevelN(maestroFormasInput(classLevels));
      expect(result.blockers.map((b) => b.kind)).toContain('any-class-level');
      expect(result.reachable).toBe(false);
    });
  });

  describe('Regression lock — existing-gated rows continue to emit at least one blocker', () => {
    const PRESTIGE_WITH_OVERRIDE = Object.keys(PRESTIGE_PREREQ_OVERRIDES);

    it.each(PRESTIGE_WITH_OVERRIDE)(
      '%s emits at least one blocker at L2 Elfo Guerrero (not reachable)',
      (classId) => {
        const input = {
          classRow: {
            id: classId,
            isBase: false,
            decodedPrereqs:
              PRESTIGE_PREREQ_OVERRIDES[
                classId as keyof typeof PRESTIGE_PREREQ_OVERRIDES
              ],
          },
          ...L2_ELFO_GUERRERO_BAB_2,
        };
        const result = reachableAtLevelN(input);
        expect(result.blockers.length).toBeGreaterThan(0);
        expect(result.reachable).toBe(false);
      },
    );
  });
});
