import type {
  CompiledFeat,
  FeatCatalog,
  FeatPrerequisites,
} from '@data-extractor/contracts/feat-catalog';
import type { ClassCatalog } from '@data-extractor/contracts/class-catalog';
import { expandFeatIdsWithImplications } from './feat-implications';
import { getClassLabel } from './get-class-label';

/**
 * Snapshot of the character build at a specific level,
 * used to evaluate feat prerequisites.
 */
export interface BuildStateAtLevel {
  /** Final ability scores including base + racial + ability increases */
  abilityScores: Record<string, number>;
  /** Base Attack Bonus at this level */
  bab: number;
  /** Character level (1-16) */
  characterLevel: number;
  /** classId -> number of levels in that class at this point */
  classLevels: Record<string, number>;
  /** Fortitude saving throw total */
  fortitudeSave: number;
  /** All feats selected/auto-granted at levels <= current */
  selectedFeatIds: Set<string>;
  /** skillId -> cumulative ranks at this level */
  skillRanks: Record<string, number>;
  /**
   * Phase 16 (D-03) — race canonical id (e.g. 'race:human',
   * 'race:mediano-fortecor'); null until origin set. Used by
   * `determineFeatSlots` to gate Humano + Mediano Fortecor L1 bonus feat.
   */
  raceId: string | null;
  /**
   * Phase 16 (D-03) — class chosen for THIS character level (multiclass
   * disambiguation). `determineFeatSlots` reads it as the active class
   * for class-bonus / auto-grant scans instead of the highest-level class.
   */
  activeClassIdAtLevel: string | null;
}

export interface PrerequisiteCheck {
  type:
    | 'ability'
    | 'bab'
    | 'feat'
    | 'skill'
    | 'level'
    | 'class-level'
    | 'spell-level'
    | 'fort-save'
    | 'or-feats'
    | 'max-level'
    | 'epic';
  label: string;
  met: boolean;
  required: string;
  current: string;
}

export interface PrerequisiteCheckResult {
  met: boolean;
  checks: PrerequisiteCheck[];
}

export const ABILITY_LABELS: Record<string, string> = {
  str: 'Fuerza',
  dex: 'Destreza',
  con: 'Constitucion',
  int: 'Inteligencia',
  wis: 'Sabiduria',
  cha: 'Carisma',
};

export const ABILITY_PREREQ_MAP: Record<string, string> = {
  minStr: 'str',
  minDex: 'dex',
  minCon: 'con',
  minInt: 'int',
  minWis: 'wis',
  minCha: 'cha',
};

/**
 * Runtime backfills for known prerequisite gaps in the committed dataset.
 * Remove entries once the compiled catalog is regenerated with matching data.
 */
const FEAT_PREREQUISITE_OVERRIDES: Record<string, Partial<FeatPrerequisites>> = {
  'feat:bardo-cancionjebkiah': {
    minLevel: 5,
    minLevelClass: 'class:bard',
    requiredSkill: { id: 'skill:interpretar', minRanks: 8 },
  },
  'feat:bardo-cancionmilcantes': {
    minLevel: 9,
    minLevelClass: 'class:bard',
    requiredSkill: { id: 'skill:interpretar', minRanks: 12 },
  },
  'feat:bardo-cancionmirlac': {
    minLevel: 10,
    minLevelClass: 'class:bard',
    requiredSkill: { id: 'skill:interpretar', minRanks: 13 },
  },
  'feat:feat-craft-wand': {
    minLevel: 5,
  },
  'feat:spellfocusabj': {
    minSpellLevel: 1,
  },
  'feat:spellfocuscon': {
    minSpellLevel: 1,
  },
  'feat:spellfocusdiv': {
    minSpellLevel: 1,
  },
  'feat:spellfocusenc': {
    minSpellLevel: 1,
  },
  'feat:spellfocusevo': {
    minSpellLevel: 1,
  },
  'feat:spellfocusill': {
    minSpellLevel: 1,
  },
  'feat:spellfocusnec': {
    minSpellLevel: 1,
  },
  'feat:spellfocustra': {
    minSpellLevel: 1,
  },
};

function getEffectiveFeatPrerequisites(feat: CompiledFeat): FeatPrerequisites {
  return {
    ...feat.prerequisites,
    ...(FEAT_PREREQUISITE_OVERRIDES[feat.id] ?? {}),
  };
}

const FULL_CASTER_SPELL_LEVELS = [
  1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 9, 9,
] as const;
const SORCERER_SPELL_LEVELS = [
  1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 9,
] as const;
const BARD_SPELL_LEVELS = [
  1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 6,
] as const;
const PALADIN_RANGER_SPELL_LEVELS = [
  0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4,
] as const;
const ASSASSIN_SPELL_LEVELS = [
  0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
] as const;
const ARTIFICE_SPELL_LEVELS = [
  1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6,
] as const;

const SPELL_LEVELS_BY_GAIN_TABLE: Record<string, readonly number[]> = {
  CLS_SPGN_ASASIN: ASSASSIN_SPELL_LEVELS,
  CLS_SPGN_BARD: BARD_SPELL_LEVELS,
  CLS_SPGN_CLER: FULL_CASTER_SPELL_LEVELS,
  CLS_SPGN_DRU: FULL_CASTER_SPELL_LEVELS,
  CLS_SPGN_ING: ARTIFICE_SPELL_LEVELS,
  CLS_SPGN_PAL: PALADIN_RANGER_SPELL_LEVELS,
  CLS_SPGN_PALA: PALADIN_RANGER_SPELL_LEVELS,
  CLS_SPGN_PALO: PALADIN_RANGER_SPELL_LEVELS,
  CLS_SPGN_PALV: PALADIN_RANGER_SPELL_LEVELS,
  CLS_SPGN_RANG: PALADIN_RANGER_SPELL_LEVELS,
  CLS_SPGN_SORC: SORCERER_SPELL_LEVELS,
  CLS_SPGN_WIZ: FULL_CASTER_SPELL_LEVELS,
};

function getHighestSpellLevel(
  buildState: BuildStateAtLevel,
  classCatalog: ClassCatalog,
): number {
  let highest = 0;

  for (const classRow of classCatalog.classes) {
    if (!classRow.spellCaster || !classRow.spellGainTableRef) {
      continue;
    }

    const classLevel = buildState.classLevels[classRow.id] ?? 0;
    const progression =
      SPELL_LEVELS_BY_GAIN_TABLE[classRow.spellGainTableRef.toUpperCase()];
    if (!progression || classLevel <= 0) {
      continue;
    }

    const primaryAbility = classRow.primaryAbility;
    if (!primaryAbility) {
      continue;
    }

    const progressionIndex = Math.min(classLevel, progression.length) - 1;
    const slotLevel = progression[progressionIndex] ?? 0;
    const abilityScore = buildState.abilityScores[primaryAbility] ?? 0;
    const abilityLimitedLevel = Math.max(0, abilityScore - 10);

    highest = Math.max(highest, Math.min(slotLevel, abilityLimitedLevel));
  }

  return highest;
}

/**
 * Evaluate all prerequisites for a single feat against the current build state.
 * Returns a per-prerequisite pass/fail report with Spanish labels.
 *
 * `classCatalog` is required for resolving `minLevelClass` prereqs to Spanish
 * class labels (FEAT-02 / Phase 12 IN-07) — pass the compiled class catalog
 * (e.g. `compiledClassCatalog` on the planner side).
 */
export function evaluateFeatPrerequisites(
  feat: CompiledFeat,
  buildState: BuildStateAtLevel,
  featCatalog: FeatCatalog,
  classCatalog: ClassCatalog,
): PrerequisiteCheckResult {
  const checks: PrerequisiteCheck[] = [];
  const prereqs = getEffectiveFeatPrerequisites(feat);
  const selectedFeatIds = expandFeatIdsWithImplications(
    buildState.selectedFeatIds,
  );

  // Ability score checks
  for (const [prereqKey, abilityKey] of Object.entries(ABILITY_PREREQ_MAP)) {
    const value = prereqs[prereqKey as keyof typeof prereqs] as number | null | undefined;

    if (value != null && value > 0) {
      const currentScore = buildState.abilityScores[abilityKey] ?? 0;

      checks.push({
        type: 'ability',
        label: ABILITY_LABELS[abilityKey] ?? abilityKey,
        met: currentScore >= value,
        required: String(value),
        current: String(currentScore),
      });
    }
  }

  // BAB check
  if (prereqs.minBab != null && prereqs.minBab > 0) {
    checks.push({
      type: 'bab',
      label: 'BAB',
      met: buildState.bab >= prereqs.minBab,
      required: `+${prereqs.minBab}`,
      current: `+${buildState.bab}`,
    });
  }

  // Required feat 1 (AND)
  if (prereqs.requiredFeat1 != null) {
    const reqFeat = featCatalog.feats.find((f) => f.id === prereqs.requiredFeat1);
    const met = selectedFeatIds.has(prereqs.requiredFeat1);

    checks.push({
      type: 'feat',
      label: reqFeat?.label ?? prereqs.requiredFeat1,
      met,
      required: reqFeat?.label ?? prereqs.requiredFeat1,
      current: met ? '(tomada)' : '(no tomada)',
    });
  }

  // Required feat 2 (AND)
  if (prereqs.requiredFeat2 != null) {
    const reqFeat = featCatalog.feats.find((f) => f.id === prereqs.requiredFeat2);
    const met = selectedFeatIds.has(prereqs.requiredFeat2);

    checks.push({
      type: 'feat',
      label: reqFeat?.label ?? prereqs.requiredFeat2,
      met,
      required: reqFeat?.label ?? prereqs.requiredFeat2,
      current: met ? '(tomada)' : '(no tomada)',
    });
  }

  // OR-required feats
  if (prereqs.orReqFeats && prereqs.orReqFeats.length > 0) {
    const anyMet = prereqs.orReqFeats.some((id) =>
      selectedFeatIds.has(id),
    );
    const labels = prereqs.orReqFeats.map((id) => {
      const f = featCatalog.feats.find((ff) => ff.id === id);
      return f?.label ?? id;
    });

    checks.push({
      type: 'or-feats',
      label: labels.join(' o '),
      met: anyMet,
      required: 'una de las siguientes',
      current: anyMet ? '(cumplido)' : '(ninguna tomada)',
    });
  }

  // Required skill 1
  if (prereqs.requiredSkill != null) {
    const { id, minRanks } = prereqs.requiredSkill;
    const currentRanks = buildState.skillRanks[id] ?? 0;

    checks.push({
      type: 'skill',
      label: id,
      met: currentRanks >= minRanks,
      required: `${minRanks} rangos`,
      current: `${currentRanks} rangos`,
    });
  }

  // Required skill 2
  if (prereqs.requiredSkill2 != null) {
    const { id, minRanks } = prereqs.requiredSkill2;
    const currentRanks = buildState.skillRanks[id] ?? 0;

    checks.push({
      type: 'skill',
      label: id,
      met: currentRanks >= minRanks,
      required: `${minRanks} rangos`,
      current: `${currentRanks} rangos`,
    });
  }

  // Min level check (only if minLevelClass is NOT present, otherwise it's a class-level check)
  if (prereqs.minLevel != null && prereqs.minLevel > 0 && prereqs.minLevelClass == null) {
    checks.push({
      type: 'level',
      label: 'Nivel de personaje',
      met: buildState.characterLevel >= prereqs.minLevel,
      required: String(prereqs.minLevel),
      current: String(buildState.characterLevel),
    });
  }

  // Class level check (minLevelClass with minLevel as the required class level)
  if (prereqs.minLevelClass != null) {
    const classId = prereqs.minLevelClass;
    const requiredLevel = prereqs.minLevel ?? 1;
    const currentClassLevel = buildState.classLevels[classId] ?? 0;
    const classLabel = getClassLabel(classId, classCatalog) ?? classId;

    checks.push({
      type: 'class-level',
      label: `Nivel de ${classLabel}`,
      met: currentClassLevel >= requiredLevel,
      required: String(requiredLevel),
      current: String(currentClassLevel),
    });
  }

  // Minimum spell level check. Spell access is derived from the class gain
  // progression and capped by the class's primary casting ability (10 + spell
  // level), so merely taking levels in a caster class cannot satisfy the gate.
  if (prereqs.minSpellLevel != null && prereqs.minSpellLevel > 0) {
    const currentSpellLevel = getHighestSpellLevel(buildState, classCatalog);

    checks.push({
      type: 'spell-level',
      label: 'Nivel de conjuro',
      met: currentSpellLevel >= prereqs.minSpellLevel,
      required: String(prereqs.minSpellLevel),
      current: String(currentSpellLevel),
    });
  }

  // Fortitude save check
  if (prereqs.minFortSave != null && prereqs.minFortSave > 0) {
    checks.push({
      type: 'fort-save',
      label: 'Salvación de Fortaleza',
      met: buildState.fortitudeSave >= prereqs.minFortSave,
      required: `+${prereqs.minFortSave}`,
      current: `+${buildState.fortitudeSave}`,
    });
  }

  // Epic prerequisite (unreachable at level 1-16)
  if (prereqs.preReqEpic === true) {
    checks.push({
      type: 'epic',
      label: 'Nivel épico',
      met: false,
      required: 'Nivel 21+',
      current: `Nivel ${buildState.characterLevel}`,
    });
  }

  // Max level check
  if (prereqs.maxLevel != null && prereqs.maxLevel > 0) {
    checks.push({
      type: 'max-level',
      label: 'Nivel máximo',
      met: buildState.characterLevel <= prereqs.maxLevel,
      required: `<= ${prereqs.maxLevel}`,
      current: String(buildState.characterLevel),
    });
  }

  return {
    met: checks.every((c) => c.met),
    checks,
  };
}
