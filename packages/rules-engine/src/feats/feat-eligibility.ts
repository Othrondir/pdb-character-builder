import type {
  ClassFeatEntry,
  CompiledFeat,
  FeatCatalog,
} from '@data-extractor/contracts/feat-catalog';
import type {
  ClassCatalog,
} from '@data-extractor/contracts/class-catalog';
import type { CanonicalId } from '../contracts/canonical-id';
import { RACE_L1_BONUS_FEATS } from '../progression/race-constants';
import {
  evaluateFeatPrerequisites,
  type BuildStateAtLevel,
  type PrerequisiteCheckResult,
} from './feat-prerequisite';
import { expandFeatIdsWithImplications } from './feat-implications';

export interface FeatSlotsAtLevel {
  /** Whether this level grants a class bonus feat pick */
  classBonusFeatSlot: boolean;
  /** Whether this level grants a general feat pick */
  generalFeatSlot: boolean;
  /**
   * Phase 16 (D-04 + D-06) — whether this level grants a race-bonus feat pick.
   * True at characterLevel === 1 when buildState.raceId is in RACE_L1_BONUS_FEATS
   * (Puerta-canon allowlist).
   */
  raceBonusFeatSlot: boolean;
  /** Feat IDs auto-granted at this class level */
  autoGrantedFeatIds: string[];
}

export type FeatSlotType = 'class-bonus' | 'general';

export interface ClassBonusScheduleInput {
  bonusFeatSchedule?: readonly number[] | null;
}

export interface EligibleFeatSet {
  /** Feats eligible for the class bonus slot */
  classBonusFeats: CompiledFeat[];
  /** Feats eligible for the general slot */
  generalFeats: CompiledFeat[];
}

/**
 * Feats that may appear in cls_feat_* manual pools but should never be picked
 * by the player. They can still be auto-granted through list=3 entries.
 */
const MANUAL_SELECTION_BLOCKED_FEAT_IDS = new Set<string>([
  'feat:feat-dragon-dis-breath',
]);

/**
 * Curated class-scoped feats that should behave like normal selectable
 * general feats even though the source tables do not expose them through
 * `ALLCLASSESCANUSE` / `list=0,onMenu=true`.
 */
const RESTRICTED_GENERAL_FEAT_ALLOWLIST: Record<string, Set<string>> = {
  'class:barbarian': new Set(['feat:furiaintimidatoria']),
  'class:bard': new Set([
    'feat:bardo-cancionjebkiah',
    'feat:bardo-cancionmilcantes',
    'feat:bardo-cancionmirlac',
    'feat:extramusic',
    'feat:feat-curse-song',
    'feat:lingeringsong',
  ]),
  'class:warlock': new Set([
    'feat:feat-craft-wand',
    'feat:maximizaraptitud-sortilega',
    'feat:potenciaraptitud-sortilega',
    'feat:solturaaptitud-sortilega',
  ]),
};

const CLASS_SCOPED_GENERAL_FEAT_FAMILIES = new Set<string>([
  'feat:spell-focus',
]);

export function isManualFeatSelectionBlocked(featId: string): boolean {
  return MANUAL_SELECTION_BLOCKED_FEAT_IDS.has(featId);
}

export function isSelectableRestrictedGeneralFeat(
  classId: CanonicalId | null,
  featId: string,
): boolean {
  if (!classId) {
    return false;
  }

  return RESTRICTED_GENERAL_FEAT_ALLOWLIST[classId]?.has(featId) ?? false;
}

export function isSelectableClassScopedGeneralFeat(
  classId: CanonicalId | null,
  feat: CompiledFeat,
  classFeatLists: FeatCatalog['classFeatLists'],
): boolean {
  if (!classId) {
    return false;
  }

  if (isSelectableRestrictedGeneralFeat(classId, feat.id)) {
    return true;
  }

  const familyId = feat.parameterizedFeatFamily?.canonicalId ?? null;
  if (
    familyId == null ||
    !CLASS_SCOPED_GENERAL_FEAT_FAMILIES.has(familyId)
  ) {
    return false;
  }

  // Puerta encodes the same selectable family inconsistently: arcane tables
  // and Druid use list=1, while Cleric, Favored Soul, Paladin variants and
  // other divine tables use list=0,onMenu=false. For this curated family,
  // class-table membership plus an ungranted non-passive row is the stable
  // signal; spell access is still enforced by the feat prerequisite evaluator.
  return classFeatLists[classId]?.some(
    (entry) =>
      entry.featId === feat.id &&
      entry.grantedOnLevel == null &&
      entry.list !== 3,
  ) ?? false;
}

export function isManualClassBonusFeatEntry(entry: ClassFeatEntry): boolean {
  return entry.list === 1 || entry.list === 2;
}

export function isImplicitClassBonusFeatForClass(
  classId: CanonicalId | null,
  classLevelInClass: number,
  feat: CompiledFeat,
): boolean {
  return (
    classId === 'class:almapredilecta' &&
    classLevelInClass === 3 &&
    feat.parameterizedFeatFamily?.canonicalId === 'feat:weapon-focus'
  );
}

/**
 * Puerta/NWN data occasionally encodes a true general feat as a passive
 * `onMenu=false` row, or even as `list=1` for a subset of classes.
 */
const GENERAL_FEAT_ENTRY_ALLOWLIST = new Set<string>(['feat:twoweap']);

export function isSelectableGeneralFeatEntry(
  entry: ClassFeatEntry,
): boolean {
  return (
    (entry.list === 0 && entry.onMenu) ||
    (entry.grantedOnLevel == null &&
      GENERAL_FEAT_ENTRY_ALLOWLIST.has(entry.featId))
  );
}

/** Standard general-feat cadence: level 1, then every three character levels. */
function isGeneralFeatLevel(characterLevel: number): boolean {
  return characterLevel === 1 || (characterLevel >= 3 && characterLevel % 3 === 0);
}

/**
 * Legacy fallback bonus-feat schedules (D-01 fallback role). Plan 16-01 landed
 * extractor-derived `bonusFeatSchedule` on every class; this map remains as a
 * per-class fallback for consumers that do not pass an extracted schedule.
 *
 * Espadachín is intentionally absent. Its class features are auto-granted
 * through list=3 entries, and its missing `cls_bfeat_swash` must not invent
 * pre-epic manual feat slots.
 *
 * Lookup precedence (Plan 16-02 D-01):
 *   compiledClass.bonusFeatSchedule ?? LEGACY_CLASS_BONUS_FEAT_SCHEDULES[classId] ?? null
 *
 * For classes whose extractor schedule is `[]` (e.g. `class:monk` — Puerta
 * dropped vanilla L1/L2/L6 bonus feats), the empty array is the authoritative
 * Puerta-canon disposition: legacy map is NOT consulted.
 */
const LEGACY_CLASS_BONUS_FEAT_SCHEDULES: Record<string, number[]> = {
  'class:fighter': [1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
  'class:caballero-arcano': [1, 14, 18],
  // Phase 12.4-03 (OQ-3) — extended after RED fixture surfaced missing cadence.
  // NWN1 EE canon sourced from cls_feat_wiz.2da / cls_feat_monk.2da / cls_feat_rog.2da:
  'class:wizard': [5, 10, 15, 20],
  'class:monk': [1, 2, 6],
  'class:rogue': [10, 13, 16, 19],
};

/**
 * Determine feat slots available at a given character level.
 *
 * Auto-granted feats (list=3 with grantedOnLevel) are collected.
 * General feat slot is available at level 1 and every three character levels
 * thereafter (3, 6, 9, 12, 15, 18, ...).
 * Class bonus feat slot is detected from classFeatLists entries where
 * list=1/2 with grantedOnLevel matching classLevelInClass,
 * OR from `compiledClass.bonusFeatSchedule` (D-01 primary) with
 * `LEGACY_CLASS_BONUS_FEAT_SCHEDULES` as fallback (D-01 secondary).
 *
 * Race-bonus: D-06 allowlist (Humano + Mediano Fortecor) at character level 1.
 *
 * Pattern S7: `compiledClass` is OPTIONAL. Engine-internal callers (e.g.
 * `per-level-budget.ts`) MUST omit it to preserve framework-agnostic
 * boundary. Planner-side callers (`selectors.ts`, `prestige-gate-build.ts`)
 * pass `compiledClassCatalog.classes.find(...)` to exercise D-01 precedence.
 */
export function determineFeatSlots(
  buildState: BuildStateAtLevel,
  classFeatLists: FeatCatalog['classFeatLists'],
  compiledClass?: ClassBonusScheduleInput | null,
): FeatSlotsAtLevel {
  const characterLevel = buildState.characterLevel;
  const classId = buildState.activeClassIdAtLevel ?? null;
  const classLevelInClass = classId
    ? buildState.classLevels[classId] ?? 0
    : 0;

  const autoGrantedFeatIds: string[] = [];
  let classBonusFeatSlot = false;

  if (classId && classFeatLists[classId]) {
    for (const entry of classFeatLists[classId]) {
      // Auto-granted: list=3 with grantedOnLevel matching this class level
      if (entry.list === 3 && entry.grantedOnLevel === classLevelInClass) {
        autoGrantedFeatIds.push(entry.featId);
      }

      // Class bonus feat slot: list=1/2 with grantedOnLevel matching.
      // `OnMenu` is radial/menu metadata in NWN data, not builder visibility.
      if (
        isManualClassBonusFeatEntry(entry) &&
        entry.grantedOnLevel === classLevelInClass
      ) {
        classBonusFeatSlot = true;
      }
    }

    // D-01 precedence ladder: compiled (extractor) wins over legacy fallback.
    // For classes with pool-style bonus feats (extractor `bonusFeatSchedule`)
    // OR Puerta custom tables that encode pools as GrantedOnLevel=99 rather
    // than null, the class schedule itself is the authoritative slot signal.
    if (!classBonusFeatSlot && classId) {
      const schedule =
        compiledClass?.bonusFeatSchedule ??
        LEGACY_CLASS_BONUS_FEAT_SCHEDULES[classId] ??
        null;
      if (schedule && schedule.includes(classLevelInClass)) {
        classBonusFeatSlot = true;
      }
    }
  }

  const generalFeatSlot = isGeneralFeatLevel(characterLevel);

  // Phase 16 (D-04 + D-06) — race-bonus feat at character level 1 for the
  // Puerta-canon allowlist. The allowlist lives
  // in progression/race-constants.ts so the per-level-budget consumer can
  // share the single source of truth.
  const raceBonusFeatSlot =
    buildState.raceId != null &&
    RACE_L1_BONUS_FEATS.has(buildState.raceId) &&
    characterLevel === 1;

  return {
    classBonusFeatSlot,
    generalFeatSlot,
    raceBonusFeatSlot,
    autoGrantedFeatIds,
  };
}

export function getAutoGrantedFeatIdsThroughClassLevel(
  classId: CanonicalId | null,
  classLevelInClass: number,
  classFeatLists: FeatCatalog['classFeatLists'],
): Set<string> {
  const autoGrantedFeatIds = new Set<string>();

  if (!classId || !classFeatLists[classId]) {
    return autoGrantedFeatIds;
  }

  for (const entry of classFeatLists[classId]) {
    if (entry.grantedOnLevel == null || entry.grantedOnLevel > classLevelInClass) {
      continue;
    }

    if (entry.list === 3) {
      autoGrantedFeatIds.add(entry.featId);
    }
  }

  return autoGrantedFeatIds;
}

/**
 * Get eligible feats for a given level split into class bonus and general pools.
 *
 * - Excludes already-selected feats (per Pitfall 6: feats are one-time selections).
 * - Excludes epic feats (preReqEpic === true, unreachable at level 1-16).
 * - Only includes feats where all prerequisites are met (D-01: only eligible feats shown by default).
 */
export function getEligibleFeats(
  buildState: BuildStateAtLevel,
  classId: CanonicalId | null,
  classLevelInClass: number,
  featCatalog: FeatCatalog,
  classCatalog: ClassCatalog,
): EligibleFeatSet {
  const classBonusFeats: CompiledFeat[] = [];
  const generalFeats: CompiledFeat[] = [];
  const currentClassAutoGrantedFeatIds = getAutoGrantedFeatIdsThroughClassLevel(
    classId,
    classLevelInClass,
    featCatalog.classFeatLists,
  );
  const selectedFeatIds = expandFeatIdsWithImplications(
    [...buildState.selectedFeatIds, ...currentClassAutoGrantedFeatIds],
  );
  const effectiveBuildState: BuildStateAtLevel = {
    ...buildState,
    selectedFeatIds,
  };
  const effectiveAutoGrantedFeatIds = expandFeatIdsWithImplications(
    currentClassAutoGrantedFeatIds,
  );

  // Build a set of class bonus feat IDs for the current class
  const classBonusFeatIds = new Set<string>();

  if (classId && featCatalog.classFeatLists[classId]) {
    for (const entry of featCatalog.classFeatLists[classId]) {
      if (isManualClassBonusFeatEntry(entry)) {
        classBonusFeatIds.add(entry.featId);
      }
    }
  }

  for (const feat of featCatalog.feats) {
    if (isManualFeatSelectionBlocked(feat.id)) {
      continue;
    }

    if (effectiveAutoGrantedFeatIds.has(feat.id)) {
      continue;
    }

    // Skip already-selected feats
    if (selectedFeatIds.has(feat.id)) {
      continue;
    }

    // Skip epic feats (unreachable at 1-16)
    if (feat.prerequisites.preReqEpic === true) {
      continue;
    }

    // Check prerequisites
    const result = evaluateFeatPrerequisites(
      feat,
      effectiveBuildState,
      featCatalog,
      classCatalog,
    );

    if (!result.met) {
      continue;
    }

    // Classify into class bonus or general
    if (
      classBonusFeatIds.has(feat.id) ||
      isImplicitClassBonusFeatForClass(classId, classLevelInClass, feat)
    ) {
      classBonusFeats.push(feat);
    }

    // General feats: globally available feats or selectable class-list entries
    if (feat.allClassesCanUse) {
      generalFeats.push(feat);
    } else if (classId && featCatalog.classFeatLists[classId]) {
      const hasGeneralEntry = featCatalog.classFeatLists[classId].some(
        (entry) =>
          entry.featId === feat.id &&
          isSelectableGeneralFeatEntry(entry),
      );

      if (
        hasGeneralEntry ||
        isSelectableClassScopedGeneralFeat(
          classId,
          feat,
          featCatalog.classFeatLists,
        )
      ) {
        generalFeats.push(feat);
      }
    }
  }

  return { classBonusFeats, generalFeats };
}

/**
 * Evaluate all feats in the catalog against the current build state.
 * Returns each feat with its full prerequisite check result.
 * Used by the search feature (D-06) to show both eligible and blocked feats with reasons.
 */
export function evaluateAllFeatsForSearch(
  buildState: BuildStateAtLevel,
  featCatalog: FeatCatalog,
  classCatalog: ClassCatalog,
): Array<{ feat: CompiledFeat; prereqResult: PrerequisiteCheckResult }> {
  return featCatalog.feats.map((feat) => ({
    feat,
    prereqResult: evaluateFeatPrerequisites(
      feat,
      buildState,
      featCatalog,
      classCatalog,
    ),
  }));
}
