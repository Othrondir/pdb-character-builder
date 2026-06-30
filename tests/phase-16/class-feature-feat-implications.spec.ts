import { beforeEach, describe, expect, it } from 'vitest';

import { useCharacterFoundationStore } from '@planner/features/character-foundation/store';
import { selectFeatBoardView } from '@planner/features/feats/selectors';
import { useFeatStore } from '@planner/features/feats/store';
import type { ProgressionLevel } from '@planner/features/level-progression/progression-fixture';
import { useLevelProgressionStore } from '@planner/features/level-progression/store';
import { useSkillStore } from '@planner/features/skills/store';
import type { CanonicalId } from '@rules-engine/contracts/canonical-id';
import { expandFeatIdsWithImplications } from '@rules-engine/feats/feat-implications';

function setClassPath(classId: CanonicalId, maxLevel: number): void {
  for (let level = 1; level <= maxLevel; level++) {
    useLevelProgressionStore
      .getState()
      .setLevelClassId(level as ProgressionLevel, classId);
  }
}

function activateLevel(level: number): void {
  useLevelProgressionStore.getState().setActiveLevel(level as ProgressionLevel);
  useFeatStore.getState().setActiveLevel(level as ProgressionLevel);
}

function snapshotBoardView() {
  return selectFeatBoardView(
    useFeatStore.getState(),
    useLevelProgressionStore.getState(),
    useCharacterFoundationStore.getState(),
    useSkillStore.getState(),
  );
}

function findOption(
  entries: ReturnType<typeof snapshotBoardView>['generalEntries'],
  featId: string,
) {
  for (const entry of entries) {
    if (entry.kind === 'feat' && entry.option.featId === featId) {
      return entry.option;
    }
    if (entry.kind === 'family') {
      const target = entry.family.targets.find(
        (option) => option.featId === featId,
      );
      if (target) return target;
    }
  }
  return null;
}

describe('Phase 16 — class feature feats count for later prerequisites', () => {
  beforeEach(() => {
    useLevelProgressionStore.getState().resetProgression();
    useFeatStore.getState().resetFeatSelections();
    useCharacterFoundationStore.getState().resetFoundation();
    useSkillStore.getState().resetSkillAllocations();
    useCharacterFoundationStore.getState().setRace('race:elf' as CanonicalId);
  });

  it('Combate con dos armas grants Ambidextrismo for later prerequisites', () => {
    const featIds = expandFeatIdsWithImplications(['feat:twoweap']);

    expect(featIds.has('feat:twoweap')).toBe(true);
    expect(featIds.has('feat:ambidex')).toBe(true);
  });

  it('armor proficiency feats do not imply lower armor proficiency feats', () => {
    const mediumArmor = expandFeatIdsWithImplications([
      'feat:competenciaarmaduraintermedia',
    ]);
    const heavyArmor = expandFeatIdsWithImplications([
      'feat:competenciaarmadurapesada',
    ]);

    expect(mediumArmor.has('feat:competenciaarmaduraintermedia')).toBe(true);
    expect(mediumArmor.has('feat:competenciaarmaduraligera')).toBe(false);
    expect(heavyArmor.has('feat:competenciaarmadurapesada')).toBe(true);
    expect(heavyArmor.has('feat:competenciaarmaduraintermedia')).toBe(false);
    expect(heavyArmor.has('feat:competenciaarmaduraligera')).toBe(false);
  });

  it('Explorador combat style two-weapon variant unlocks later two-weapon feats', () => {
    setClassPath('class:ranger' as CanonicalId, 3);
    useCharacterFoundationStore.getState().setBaseAttribute('dex', 15);
    useFeatStore
      .getState()
      .setClassFeat(
        2 as ProgressionLevel,
        'feat:estilodecombatedosarmas' as CanonicalId,
      );

    activateLevel(3);
    const board = snapshotBoardView();
    const twoWeaponDefense = findOption(
      board.generalEntries,
      'feat:defensacondosarmas',
    );

    expect(twoWeaponDefense?.rowState).toBe('selectable');

    const buildStateFeatIds = expandFeatIdsWithImplications([
      'feat:estilodecombatedosarmas',
    ]);
    expect(buildStateFeatIds.has('feat:twoweap')).toBe(true);
    expect(buildStateFeatIds.has('feat:ambidex')).toBe(true);
  });

  it('Alma Predilecta level 3 offers simple-weapon focus choices as class feats', () => {
    setClassPath('class:almapredilecta' as CanonicalId, 3);

    activateLevel(3);
    const board = snapshotBoardView();
    const clubFocus = findOption(
      board.classBonusEntries,
      'feat:weapfocclub',
    );

    expect(board.activeSheet.hasClassBonusSlot).toBe(true);
    expect(clubFocus?.rowState).toBe('selectable');
  });

  it('Bardo level 1 offers bard-specific song feats as general feats', () => {
    setClassPath('class:bard' as CanonicalId, 1);

    activateLevel(1);
    const board = snapshotBoardView();
    const extraMusic = findOption(board.generalEntries, 'feat:extramusic');
    const lingeringSong = findOption(board.generalEntries, 'feat:lingeringsong');
    const curseSong = findOption(board.generalEntries, 'feat:feat-curse-song');

    expect(board.activeSheet.hasGeneralSlot).toBe(true);
    expect(extraMusic?.rowState).toBe('selectable');
    expect(lingeringSong?.rowState).toBe('selectable');
    expect(curseSong?.rowState).toBe('selectable');
  });

  it('Maestro de múltiples formas keeps class-granted medium armor isolated from light and heavy armor prerequisites', () => {
    for (let level = 1; level <= 5; level++) {
      useLevelProgressionStore
        .getState()
        .setLevelClassId(level as ProgressionLevel, 'class:sorcerer' as CanonicalId);
    }
    useLevelProgressionStore
      .getState()
      .setLevelClassId(
        6 as ProgressionLevel,
        'class:maestro-formas' as CanonicalId,
      );

    activateLevel(6);
    const board = snapshotBoardView();
    const lightArmor = findOption(
      board.generalEntries,
      'feat:competenciaarmaduraligera',
    );
    const mediumArmor = findOption(
      board.generalEntries,
      'feat:competenciaarmaduraintermedia',
    );
    const heavyArmor = findOption(
      board.generalEntries,
      'feat:competenciaarmadurapesada',
    );

    expect(lightArmor?.rowState).toBe('selectable');
    expect(mediumArmor).toBeNull();
    expect(heavyArmor?.rowState).toBe('blocked-prereq');
    expect(heavyArmor?.blockedReason?.reasonLabel).toMatch(/armadura \(ligera\)/i);
  });
});
