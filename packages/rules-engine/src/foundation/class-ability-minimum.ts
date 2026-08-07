/**
 * NWN1 character generation reserves a final score of 11 in the casting
 * ability of a spellcasting starting class. The racial modifier participates
 * in that final score, so the point-buy base floor is `11 - racialModifier`.
 *
 * This is a level-1 character-generation rule. Taking a spellcasting class
 * later through multiclassing does not retroactively impose the floor.
 */
export const NWN1_STARTING_CASTER_ABILITY_MINIMUM = 11;

export interface StartingClassAbilityMinimum {
  ability: string;
  minimumBaseScore: number;
  minimumFinalScore: number;
}

export interface DeriveStartingClassAbilityMinimumInput {
  ability: string | null;
  isBaseClass: boolean;
  racialModifier: number;
  spellCaster: boolean;
}

export function deriveStartingClassAbilityMinimum(
  input: DeriveStartingClassAbilityMinimumInput,
): StartingClassAbilityMinimum | null {
  if (!input.isBaseClass || !input.spellCaster || !input.ability) {
    return null;
  }

  return {
    ability: input.ability,
    minimumBaseScore:
      NWN1_STARTING_CASTER_ABILITY_MINIMUM - input.racialModifier,
    minimumFinalScore: NWN1_STARTING_CASTER_ABILITY_MINIMUM,
  };
}

export function applyStartingClassAbilityMinimum<T extends Record<string, number>>(
  baseAttributes: T,
  requirement: StartingClassAbilityMinimum | null,
): T {
  if (
    requirement === null ||
    baseAttributes[requirement.ability] === undefined ||
    baseAttributes[requirement.ability] >= requirement.minimumBaseScore
  ) {
    return baseAttributes;
  }

  return {
    ...baseAttributes,
    [requirement.ability]: requirement.minimumBaseScore,
  };
}
