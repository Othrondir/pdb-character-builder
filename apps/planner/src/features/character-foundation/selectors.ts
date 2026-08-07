import type { ValidationOutcome } from '@rules-engine/contracts/validation-outcome';
import type { CanonicalId } from '@rules-engine/contracts/canonical-id';
import {
  calculateAbilityBudgetSnapshot,
  deriveAbilityBudgetRules,
  type AbilityBudgetRules,
} from '@rules-engine/foundation/ability-budget';
import {
  deriveStartingClassAbilityMinimum,
  type StartingClassAbilityMinimum,
} from '@rules-engine/foundation/class-ability-minimum';
import {
  evaluateOriginSelection,
  getAllowedSubraces,
} from '@rules-engine/foundation/origin-rules';
import { groupRacesByParent } from '@rules-engine/foundation/group-races-by-parent';
import { plannerRaceCatalog } from '@planner/data/race-catalog';
import { shellCopyEs } from '@planner/lib/copy/es';
import {
  getPhase04ClassRecord,
  plannerClassCatalog,
} from '@planner/features/level-progression/class-fixture';

import {
  ATTRIBUTE_KEYS,
  phase03FoundationFixture,
  type AttributeKey,
  type FoundationStatus,
} from './foundation-fixture';
import type { CharacterFoundationStoreState } from './store';

type FoundationControlKey =
  | 'alignment'
  | 'attributes'
  | 'race'
  | 'subrace';

export interface FoundationOptionView {
  blocked: boolean;
  disabled: boolean;
  id: CanonicalId;
  label: string;
  selected: boolean;
}

export interface FoundationValidationView {
  controlMessages: Record<FoundationControlKey, string | null>;
  controlStatuses: Record<FoundationControlKey, FoundationStatus | null>;
  summaryStatus: FoundationStatus;
}

export interface FoundationSummaryView {
  characterLabel: string;
  datasetId: string;
  planState: string;
  selectedAlignmentLabel: string | null;
  selectedRaceLabel: string | null;
  selectedSubraceLabel: string | null;
  summaryStatus: FoundationStatus;
}

/**
 * Phase 17 (ATTR-02) — per-race point-buy curve resolution.
 *
 * Reads `plannerRaceCatalog.races[].abilitiesPointBuyNumber`, sourced from
 * `racialtypes.2da:AbilitiesPointBuyNumber` through the compiled catalog, and
 * composes with `NWN1_POINT_BUY_COST_TABLE` via `deriveAbilityBudgetRules`.
 * Returns null when raceId is null OR unknown OR the race's
 * `abilitiesPointBuyNumber` is null. Null routes through
 * `calculateAbilityBudgetSnapshot`'s null branch (Phase 12.6 D-05),
 * which emits rule:point-buy-missing.
 */
export function selectAbilityBudgetRulesForRace(
  raceId: CanonicalId | null,
): AbilityBudgetRules | null {
  if (!raceId) return null;
  const race = plannerRaceCatalog.races.find((r) => r.id === raceId);
  if (!race) return null;
  return deriveAbilityBudgetRules(race);
}

export type PlannerStartingClassAbilityMinimum = StartingClassAbilityMinimum & {
  ability: AttributeKey;
};

/**
 * Planner boundary adapter for NWN1's level-1 caster floor. The rules-engine
 * stays data-source agnostic; this selector joins its structural input with
 * the compiled class catalog and the planner's base/prestige projection.
 */
export function selectStartingClassAbilityMinimum(
  startingClassId: CanonicalId | null,
  racialModifiers: Record<AttributeKey, number> | null,
): PlannerStartingClassAbilityMinimum | null {
  if (!startingClassId) return null;

  const compiledClass = plannerClassCatalog.classes.find(
    (candidate) => candidate.id === startingClassId,
  );
  const plannerClass = getPhase04ClassRecord(startingClassId);
  const ability = compiledClass?.primaryAbility ?? null;
  if (
    !compiledClass ||
    !plannerClass ||
    !ability ||
    !ATTRIBUTE_KEYS.includes(ability)
  ) {
    return null;
  }

  return deriveStartingClassAbilityMinimum({
    ability,
    isBaseClass: plannerClass.kind === 'base',
    racialModifier: racialModifiers?.[ability] ?? 0,
    spellCaster: compiledClass.spellCaster,
  }) as PlannerStartingClassAbilityMinimum | null;
}

function findAlignment(alignmentId: CanonicalId | null) {
  if (!alignmentId) {
    return null;
  }

  return (
    phase03FoundationFixture.alignments.find(
      (alignment) => alignment.id === alignmentId,
    ) ?? null
  );
}

function findRace(raceId: CanonicalId | null) {
  if (!raceId) {
    return null;
  }

  return phase03FoundationFixture.races.find((race) => race.id === raceId) ?? null;
}

function findSubrace(subraceId: CanonicalId | null) {
  if (!subraceId) {
    return null;
  }

  return (
    phase03FoundationFixture.subraces.find(
      (subrace) => subrace.id === subraceId,
    ) ?? null
  );
}

function pickMostSevereStatus(
  ...statuses: Array<FoundationStatus | null | undefined>
): FoundationStatus {
  if (statuses.includes('illegal')) {
    return 'illegal';
  }

  if (statuses.includes('blocked')) {
    return 'blocked';
  }

  return 'legal';
}

function getControlStatus(
  selectedId: CanonicalId | null,
  issues: ValidationOutcome[],
): FoundationStatus | null {
  if (!selectedId) {
    return null;
  }

  const matchingStatuses = issues
    .filter((issue) => issue.affectedIds.includes(selectedId))
    .map((issue) => issue.status as FoundationStatus);

  if (matchingStatuses.length === 0) {
    return null;
  }

  return pickMostSevereStatus(...matchingStatuses);
}

function getLabelById(id: string | null): string | null {
  if (!id) {
    return null;
  }

  const option =
    phase03FoundationFixture.races.find((race) => race.id === id) ??
    phase03FoundationFixture.subraces.find((subrace) => subrace.id === id) ??
    phase03FoundationFixture.alignments.find((alignment) => alignment.id === id);

  return option?.label ?? null;
}

const NO_DEITY = { allowedAlignmentIds: [] as CanonicalId[], id: 'deity:none' as CanonicalId };

function createOriginEvaluation(state: CharacterFoundationStoreState) {
  return evaluateOriginSelection({
    alignmentId: state.alignmentId,
    alignments: phase03FoundationFixture.alignments,
    deityId: NO_DEITY.id,
    deities: [NO_DEITY],
    raceId: state.raceId,
    races: phase03FoundationFixture.races,
    subraceId: state.subraceId,
    subraces: phase03FoundationFixture.subraces,
  });
}

export function selectOriginOptions(state: CharacterFoundationStoreState) {
  const selectedAlignment = findAlignment(state.alignmentId);
  const selectedRace = findRace(state.raceId);
  const selectedSubrace = findSubrace(state.subraceId);
  const subraceLocked = state.raceId === null;
  const alignmentLocked = state.raceId === null;

  // Phase 12.1 Plan 02 D-03: parent→subrace tree is derived via a pure
  // rules-engine helper so the dropdown-pair contract is explicit and
  // unit-testable without a DOM. The alignment/deity gating still runs
  // through `getAllowedSubraces` below — the tree only scopes which subraces
  // are candidates for the currently selected parent.
  const raceTree = groupRacesByParent(
    plannerRaceCatalog.races,
    plannerRaceCatalog.subraces,
  );
  const childrenOfSelectedParent = state.raceId
    ? (raceTree.get(state.raceId)?.subraces ?? [])
    : [];
  const candidateSubraceIds = new Set(
    childrenOfSelectedParent.map((subrace) => subrace.id),
  );

  const visibleSubraceIds = new Set(
    getAllowedSubraces({
      alignmentId: state.alignmentId,
      alignments: phase03FoundationFixture.alignments,
      deityId: NO_DEITY.id,
      deities: [NO_DEITY],
      raceId: state.raceId,
      races: phase03FoundationFixture.races,
      subraceId: state.subraceId,
      subraces: phase03FoundationFixture.subraces,
    }).map((subrace) => subrace.id),
  );
  const visibleSubraces = phase03FoundationFixture.subraces.filter(
    (subrace) =>
      visibleSubraceIds.has(subrace.id) && candidateSubraceIds.has(subrace.id),
  );

  return {
    alignments: phase03FoundationFixture.alignments.map((alignment) => ({
      blocked:
        !alignmentLocked &&
        ((selectedRace !== null &&
          !selectedRace.allowedAlignmentIds.includes(alignment.id)) ||
          (selectedSubrace !== null &&
            !selectedSubrace.allowedAlignmentIds.includes(alignment.id))),
      disabled: alignmentLocked,
      id: alignment.id,
      label: alignment.label,
      selected: alignment.id === state.alignmentId,
    })),
    locks: {
      alignment: alignmentLocked,
      subrace: subraceLocked,
    },
    races: phase03FoundationFixture.races.map((race) => ({
      blocked:
        (selectedSubrace !== null && selectedSubrace.parentRaceId !== race.id) ||
        (selectedAlignment !== null &&
          !race.allowedAlignmentIds.includes(selectedAlignment.id)),
      disabled: false,
      id: race.id,
      label: race.label,
      selected: race.id === state.raceId,
    })),
    subraces: visibleSubraces.map((subrace) => ({
      blocked:
        !subraceLocked &&
        selectedAlignment !== null &&
        !subrace.allowedAlignmentIds.includes(selectedAlignment.id),
      disabled: subraceLocked,
      id: subrace.id,
      label: subrace.label,
      selected: subrace.id === state.subraceId,
    })),
  } satisfies {
    alignments: FoundationOptionView[];
    locks: Record<'alignment' | 'subrace', boolean>;
    races: FoundationOptionView[];
    subraces: FoundationOptionView[];
  };
}

export function selectOriginReadyForAbilities(
  state: CharacterFoundationStoreState,
): boolean {
  return createOriginEvaluation(state).summaryStatus === 'legal';
}

export function selectAttributeBudgetSnapshot(
  state: CharacterFoundationStoreState,
  startingClassId?: CanonicalId | null,
) {
  const startingClassMinimum =
    startingClassId === undefined
      ? null
      : selectStartingClassAbilityMinimum(
          startingClassId,
          state.racialModifiers,
        );
  return calculateAbilityBudgetSnapshot({
    // Phase 12.6 (D-06, D-09) — runtime path resolves point-buy rules per
    // race via the snapshot selector. Null routes through the fail-closed
    // null branch in calculateAbilityBudgetSnapshot (ATTR-01 R3).
    attributeRules: selectAbilityBudgetRulesForRace(state.raceId),
    baseAttributes: state.baseAttributes,
    ...(startingClassMinimum
      ? {
          minimumBaseScores: {
            [startingClassMinimum.ability]:
              startingClassMinimum.minimumBaseScore,
          },
        }
      : {}),
    originReady: selectOriginReadyForAbilities(state),
    ...(startingClassId !== undefined
      ? { startingClassReady: startingClassId !== null }
      : {}),
  });
}

export function selectFoundationValidation(
  state: CharacterFoundationStoreState,
  startingClassId?: CanonicalId | null,
): FoundationValidationView {
  const originEvaluation = createOriginEvaluation(state);
  const attributeSnapshot = selectAttributeBudgetSnapshot(state, startingClassId);
  const raceStatus = getControlStatus(state.raceId, originEvaluation.issues);
  const subraceStatus = getControlStatus(state.subraceId, originEvaluation.issues);
  const alignmentStatus = getControlStatus(
    state.alignmentId,
    originEvaluation.issues,
  );
  const attributesStatus =
    attributeSnapshot.status === 'legal'
      ? null
      : (attributeSnapshot.status as FoundationStatus);
  const controlStatuses = {
    alignment: alignmentStatus,
    attributes: attributesStatus,
    race: raceStatus,
    subrace: subraceStatus,
  } satisfies Record<FoundationControlKey, FoundationStatus | null>;

  return {
    controlMessages: {
      alignment: alignmentStatus ? shellCopyEs.foundation.blockedChoice : null,
      attributes: attributesStatus ? shellCopyEs.foundation.blockedChoice : null,
      race: raceStatus ? shellCopyEs.foundation.blockedChoice : null,
      subrace: subraceStatus ? shellCopyEs.foundation.blockedChoice : null,
    },
    controlStatuses,
    summaryStatus: pickMostSevereStatus(
      originEvaluation.summaryStatus,
      attributeSnapshot.status as FoundationStatus,
    ),
  };
}

export function selectFoundationSummary(
  state: CharacterFoundationStoreState,
  startingClassId?: CanonicalId | null,
): FoundationSummaryView {
  const selectedRaceLabel = getLabelById(state.raceId);
  const selectedSubraceLabel = getLabelById(state.subraceId);
  const selectedAlignmentLabel = getLabelById(state.alignmentId);
  const validation = selectFoundationValidation(state, startingClassId);
  const characterParts = [
    selectedRaceLabel,
    selectedSubraceLabel,
    selectedAlignmentLabel,
  ].filter((part): part is string => Boolean(part));

  return {
    characterLabel:
      characterParts.join(' · ') || shellCopyEs.summaryValues.character,
    datasetId: state.datasetId,
    planState:
      validation.summaryStatus === 'legal'
        ? shellCopyEs.foundation.planStates.ready
        : validation.summaryStatus === 'illegal'
          ? shellCopyEs.foundation.planStates.invalid
          : shellCopyEs.foundation.planStates.blocked,
    selectedAlignmentLabel,
    selectedRaceLabel,
    selectedSubraceLabel,
    summaryStatus: validation.summaryStatus,
  };
}
