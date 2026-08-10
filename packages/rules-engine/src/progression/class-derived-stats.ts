export type ClassAbilityKey = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export type ClassLevelRecord = {
  classId?: string | null;
};

export type ClassAbilityBonuses = Record<ClassAbilityKey, number>;

const RED_DRAGON_DISCIPLE_ID = 'class:discipulodedragon';

const RED_DRAGON_DISCIPLE_ABILITY_GAINS: Readonly<
  Record<number, Partial<ClassAbilityBonuses>>
> = {
  2: { str: 2 },
  4: { str: 2 },
  7: { con: 2 },
  9: { int: 2 },
  10: { cha: 2, str: 4 },
};

function createEmptyBonuses(): ClassAbilityBonuses {
  return { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
}

/**
 * Computes permanent ability gains awarded by class progression.
 *
 * These are separate from the character-level ability point selected every
 * four levels. A class gain is applied when the corresponding class level is
 * reached, so multiclass ordering is handled by counting occurrences.
 */
export function computeClassAbilityBonuses(
  levels: readonly ClassLevelRecord[],
): ClassAbilityBonuses {
  const bonuses = createEmptyBonuses();
  const classLevels: Record<string, number> = {};

  for (const record of levels) {
    if (!record.classId) {
      continue;
    }

    const classLevel = (classLevels[record.classId] ?? 0) + 1;
    classLevels[record.classId] = classLevel;

    if (record.classId !== RED_DRAGON_DISCIPLE_ID) {
      continue;
    }

    const gains = RED_DRAGON_DISCIPLE_ABILITY_GAINS[classLevel];
    if (!gains) {
      continue;
    }

    for (const [ability, amount] of Object.entries(gains) as [
      ClassAbilityKey,
      number,
    ][]) {
      bonuses[ability] += amount;
    }
  }

  return bonuses;
}
