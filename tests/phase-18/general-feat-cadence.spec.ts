import { describe, expect, it } from 'vitest';

import { compiledClassCatalog } from '@planner/data/compiled-classes';
import { compiledFeatCatalog } from '@planner/data/compiled-feats';
import { compiledRaceCatalog } from '@planner/data/compiled-races';
import { BASE_CLASS_ALLOWLIST } from '@planner/features/level-progression/class-fixture';
import type { CanonicalId } from '@rules-engine/contracts/canonical-id';
import {
  computePerLevelBudget,
  type BuildSnapshot,
  type ClassCatalogInput,
  type FeatCatalogInput,
  type RaceCatalogInput,
} from '@rules-engine/progression/per-level-budget';

const classInput: ClassCatalogInput = {
  classes: compiledClassCatalog.classes.map((compiledClass) => ({
    bonusFeatSchedule: compiledClass.bonusFeatSchedule,
    id: compiledClass.id,
    skillPointsPerLevel: compiledClass.skillPointsPerLevel,
  })),
};

const featInput: FeatCatalogInput = {
  classFeatLists: compiledFeatCatalog.classFeatLists,
};

const raceInput: RaceCatalogInput = {
  races: compiledRaceCatalog.races.map((race) => ({ id: race.id })),
};

function buildThroughLevel(classId: CanonicalId, level: number): BuildSnapshot {
  const classByLevel: Record<number, CanonicalId> = {};
  for (let currentLevel = 1; currentLevel <= level; currentLevel += 1) {
    classByLevel[currentLevel] = classId;
  }

  return {
    abilityScores: { int: 10 },
    chosenFeatIdsAtLevel: () => [],
    classByLevel,
    intAbilityIncreasesBeforeLevel: () => 0,
    raceId: null,
    spentSkillPointsAtLevel: () => 0,
  };
}

describe('Phase 18 — cadencia estándar de dotes generales', () => {
  it('concede una dote en 1, 3, 6, 9, 12, 15 y 18 para todas las clases básicas', () => {
    const expectedFeatLevels = [1, 3, 6, 9, 12, 15, 18];

    for (const classId of BASE_CLASS_ALLOWLIST) {
      const actualFeatLevels: number[] = [];

      for (let level = 1; level <= 18; level += 1) {
        const budget = computePerLevelBudget(
          buildThroughLevel(classId, level),
          level,
          classInput,
          featInput,
          raceInput,
        );

        if (budget.featSlots.general === 1) {
          actualFeatLevels.push(level);
        }
      }

      expect(actualFeatLevels, classId).toEqual(expectedFeatLevels);
    }
  });
});
