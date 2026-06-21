import { useCharacterFoundationStore } from '@planner/features/character-foundation/store';
import { useLevelProgressionStore } from '@planner/features/level-progression/store';
import { useSkillStore } from '@planner/features/skills/store';
import { getGeneralFeatIds, useFeatStore } from '@planner/features/feats/store';
import { compiledRaceCatalog } from '@planner/data/compiled-races';
import { plannerClassCatalog } from '@planner/features/level-progression/class-fixture';
import { compiledSkillCatalog } from '@planner/features/skills/compiled-skill-catalog';
import { compiledFeatCatalog } from '@planner/features/feats/compiled-feat-catalog';
import {
  phase03FoundationFixture,
  type AttributeKey,
} from '@planner/features/character-foundation/foundation-fixture';
import { computeFinalAttributeTotals } from '@planner/features/character-foundation/final-attributes';
import { formatDatasetLabel } from '@planner/data/ruleset-version';
import { shellCopyEs } from '@planner/lib/copy/es';
import {
  computeSavingThrowTotals,
  computeTotalBab,
} from '@rules-engine/feats/bab-calculator';
import type { ProgressionLevel } from '@planner/lib/sections';

type ProgressionRow = {
  level: ProgressionLevel;
  classLabel: string | null;
  abilityScores: Record<AttributeKey, number>;
  // Derived-stat columns are `number | null`. `null` means the rules-engine helper is
  // missing and the table renders em-dash. Never substitute `0`.
  cumulativeBab: number | null;
  cumulativeFort: number | null;
  cumulativeRef: number | null;
  cumulativeWill: number | null;
  generalFeatLabel: string | null;
  classFeatLabel: string | null;
};

type SkillRow = {
  allocationLabel: string;
  allocations: {
    label: string;
    level: ProgressionLevel;
    ranks: number;
  }[];
  skillId: string;
  skillLabel: string;
};

export interface ResumenViewModel {
  identity: {
    name: string;
    raceLabel: string;
    subraceLabel: string | null;
    alignmentLabel: string;
    datasetLabel: string;
  };
  progression: ProgressionRow[];
  skills: SkillRow[];
}

function findRaceLabel(raceId: string | null): string {
  if (!raceId) return shellCopyEs.resumen.notAvailable;
  const compiled = compiledRaceCatalog.races.find((r) => r.id === raceId);
  if (compiled) return compiled.label;
  // Fallback to foundation-fixture for race IDs that the compiled catalog lacks.
  const fixture = phase03FoundationFixture.races.find((r) => r.id === raceId);
  return fixture?.label ?? shellCopyEs.resumen.notAvailable;
}

function findSubraceLabel(subraceId: string | null): string | null {
  if (!subraceId) return null;
  const fixture = phase03FoundationFixture.subraces.find((s) => s.id === subraceId);
  return fixture?.label ?? null;
}

function findAlignmentLabel(alignmentId: string | null): string {
  if (!alignmentId) return shellCopyEs.resumen.notAvailable;
  const fixture = phase03FoundationFixture.alignments.find((a) => a.id === alignmentId);
  return fixture?.label ?? shellCopyEs.resumen.notAvailable;
}

function findClassLabel(classId: string | null): string | null {
  if (!classId) return null;
  return plannerClassCatalog.classes.find((c) => c.id === classId)?.label ?? null;
}

function findFeatLabel(featId: string | null): string | null {
  if (!featId) return null;
  return compiledFeatCatalog.feats.find((f) => f.id === featId)?.label ?? null;
}

function formatSkillRanks(ranks: number): string {
  return Number.isInteger(ranks)
    ? String(ranks)
    : String(ranks).replace('.', ',');
}

function formatSkillAllocationLabel(
  level: ProgressionLevel,
  ranks: number,
): string {
  return `N${level} +${formatSkillRanks(ranks)}`;
}

/**
 * Build a { classId -> cumulative level count } map for the levels up to and including
 * the given level. Fed directly to rules-engine helpers.
 */
function computeCumulativeClassLevels(
  progressionLevels: { level: ProgressionLevel; classId: string | null }[],
  upTo: ProgressionLevel,
): Record<string, number> {
  const classLevels: Record<string, number> = {};
  for (const rec of progressionLevels) {
    if (rec.level <= upTo && rec.classId) {
      classLevels[rec.classId] = (classLevels[rec.classId] ?? 0) + 1;
    }
  }
  return classLevels;
}

/**
 * Hook: subscribes to all four planner stores and projects the Resumen view-model.
 * Component re-renders automatically when any underlying store changes.
 */
export function useResumenViewModel(): ResumenViewModel {
  const foundation = useCharacterFoundationStore();
  const progression = useLevelProgressionStore();
  const skills = useSkillStore();
  const feats = useFeatStore();

  // --- Identity block ---
  const raceLabel = findRaceLabel(foundation.raceId);
  const subraceLabel = findSubraceLabel(foundation.subraceId);
  const alignmentLabel = findAlignmentLabel(foundation.alignmentId);

  // --- Progression: 16 rows with derived stats at each level ---
  const progressionRows: ProgressionRow[] = progression.levels.map((lv) => {
    const classLevels = computeCumulativeClassLevels(
      progression.levels.map((r) => ({ level: r.level, classId: r.classId })),
      lv.level,
    );
    // Skip derived-stat calc when there's no class chain yet — render em-dash instead of 0.
    const hasAnyClass = Object.keys(classLevels).length > 0;
    const bab = hasAnyClass ? computeTotalBab(classLevels, plannerClassCatalog) : null;
    const abilityTotalsAtLevel = computeFinalAttributeTotals(
      foundation.baseAttributes,
      foundation.racialModifiers,
      progression.levels.filter((record) => record.level <= lv.level),
      {
        characterLevel: lv.level,
        raceId: foundation.raceId,
        subraceId: foundation.subraceId,
      },
    );
    const saves = hasAnyClass
      ? computeSavingThrowTotals(
          classLevels,
          plannerClassCatalog,
          abilityTotalsAtLevel,
        )
      : null;

    const featRow = feats.levels.find((f) => f.level === lv.level);

    return {
      level: lv.level,
      classLabel: findClassLabel(lv.classId),
      abilityScores: abilityTotalsAtLevel,
      cumulativeBab: bab,
      cumulativeFort: saves?.fortitude ?? null,
      cumulativeRef: saves?.reflex ?? null,
      cumulativeWill: saves?.will ?? null,
      generalFeatLabel:
        getGeneralFeatIds(featRow)
          .map((featId) => findFeatLabel(featId) ?? featId)
          .join(', ') || null,
      classFeatLabel: findFeatLabel(featRow?.classFeatId ?? null),
    };
  });

  // --- Skills: per-level assignment guide for reproducing the build in-game ---
  const allocationsBySkillId = new Map<string, SkillRow['allocations']>();
  for (const lvSkill of skills.levels) {
    for (const alloc of lvSkill.allocations) {
      const skillAllocations = allocationsBySkillId.get(alloc.skillId) ?? [];
      skillAllocations.push({
        label: formatSkillAllocationLabel(lvSkill.level, alloc.rank),
        level: lvSkill.level,
        ranks: alloc.rank,
      });
      allocationsBySkillId.set(alloc.skillId, skillAllocations);
    }
  }

  const skillRows: SkillRow[] = compiledSkillCatalog.skills
    .slice()
    .sort((a, b) => a.label.localeCompare(b.label))
    .flatMap((skill) => {
      const allocations = allocationsBySkillId.get(skill.id) ?? [];
      if (allocations.length === 0) {
        return [];
      }

      allocations.sort((left, right) => left.level - right.level);
      return [{
        allocationLabel: allocations.map((entry) => entry.label).join(', '),
        allocations,
        skillId: skill.id,
        skillLabel: skill.label,
      }];
    });

  return {
    identity: {
      name: shellCopyEs.resumen.emptyNamePlaceholder,
      raceLabel,
      subraceLabel,
      alignmentLabel,
      datasetLabel: formatDatasetLabel(),
    },
    progression: progressionRows,
    skills: skillRows,
  };
}
