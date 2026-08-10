// @vitest-environment jsdom
import { afterEach, beforeEach, describe, it, expect } from 'vitest';
import { cleanup, renderHook } from '@testing-library/react';
import { useCharacterFoundationStore } from '@planner/features/character-foundation/store';
import { useLevelProgressionStore } from '@planner/features/level-progression/store';
import { useSkillStore } from '@planner/features/skills/store';
import { useFeatStore } from '@planner/features/feats/store';
import { useResumenViewModel } from '@planner/features/summary/resumen-selectors';
import { formatDatasetLabel } from '@planner/data/ruleset-version';

describe('useResumenViewModel', () => {
  beforeEach(() => {
    useCharacterFoundationStore.getState().resetFoundation();
    useLevelProgressionStore.getState().resetProgression();
    useSkillStore.getState().resetSkillAllocations();
    useFeatStore.getState().resetFeatSelections();
  });

  afterEach(() => {
    cleanup();
  });

  it('projects identity labels from the foundation store', () => {
    const foundation = useCharacterFoundationStore.getState();
    foundation.setRace('race:human');
    foundation.setAlignment('alignment:lawful-good');

    const { result } = renderHook(() => useResumenViewModel());
    expect(result.current.identity.raceLabel).toBe('Humano');
    expect(result.current.identity.alignmentLabel).toBe('Legal bueno');
    expect(result.current.identity.datasetLabel).toBe(formatDatasetLabel());
  });

  // Phase 12.9-01 / D-08: ResumenViewModel.attributes field removed — the
  // Resumen route no longer renders an attributes table (identity-header
  // replaces it in Plan 02). The previous "emits six attribute rows ..." and
  // "derives ability modifier ..." cases exercised deleted surface and are
  // dropped here.

  it('emits progression rows for all 20 levels; empty classes render null classLabel (UAT-2026-04-20 P6)', () => {
    const { result } = renderHook(() => useResumenViewModel());
    expect(result.current.progression).toHaveLength(20);
    for (const row of result.current.progression) {
      expect(row.classLabel).toBeNull();
      // Derived-stat cells MUST be null when no class chain exists — the table renders em-dash.
      expect(row.cumulativeBab).toBeNull();
      expect(row.cumulativeFort).toBeNull();
      expect(row.cumulativeRef).toBeNull();
      expect(row.cumulativeWill).toBeNull();
    }
  });

  it('computes cumulativeBab once a class is assigned at level 1', () => {
    const progression = useLevelProgressionStore.getState();
    progression.setLevelClassId(1, 'class:fighter');
    const foundation = useCharacterFoundationStore.getState();
    foundation.setRace('race:human');
    foundation.setAlignment('alignment:lawful-good');

    const { result } = renderHook(() => useResumenViewModel());
    // Fighter is high-BAB → level 1 contributes +1 BAB.
    expect(result.current.progression[0].cumulativeBab).toBe(1);
    // Levels 2..16 have no class yet, so they stay at the level-1 cumulative (1).
    expect(result.current.progression[1].cumulativeBab).toBe(1);
  });

  it('computes cumulative saving throws as class progression plus ability modifiers', () => {
    const foundation = useCharacterFoundationStore.getState();
    foundation.setRace('race:human');
    foundation.setAlignment('alignment:chaotic-evil');
    foundation.setBaseAttribute('str', 16);
    foundation.setBaseAttribute('dex', 14);
    foundation.setBaseAttribute('con', 12);
    foundation.setBaseAttribute('int', 12);
    foundation.setBaseAttribute('wis', 8);
    foundation.setBaseAttribute('cha', 18);

    const progression = useLevelProgressionStore.getState();
    for (let level = 1; level <= 16; level += 1) {
      progression.setLevelClassId(level as any, 'class:warlock');
    }

    const { result } = renderHook(() => useResumenViewModel());
    const level16 = result.current.progression[15];

    expect(level16.cumulativeFort).toBe(6);
    expect(level16.cumulativeRef).toBe(7);
    expect(level16.cumulativeWill).toBe(9);
  });

  it('includes the Umbra +4 luck bonus in cumulative saving throws', () => {
    const foundation = useCharacterFoundationStore.getState();
    foundation.setRace('race:human');
    foundation.setSubrace('subrace:umbra');
    foundation.setBaseAttribute('dex', 14);
    foundation.setBaseAttribute('con', 12);
    foundation.setBaseAttribute('wis', 8);

    const progression = useLevelProgressionStore.getState();
    for (let level = 1; level <= 16; level += 1) {
      progression.setLevelClassId(level as any, 'class:warlock');
    }

    const { result } = renderHook(() => useResumenViewModel());
    const level16 = result.current.progression[15];

    expect(level16.cumulativeFort).toBe(11);
    expect(level16.cumulativeRef).toBe(11);
    expect(level16.cumulativeWill).toBe(13);
  });

  it('emits no skill rows when no ranks have been assigned', () => {
    const { result } = renderHook(() => useResumenViewModel());
    expect(result.current.skills).toEqual([]);
  });

  it('emits per-level skill assignment labels for reproducing the build in-game', () => {
    const skillStore = useSkillStore.getState();
    skillStore.setSkillRank(1 as any, 'skill:esconderse' as any, 4);
    skillStore.setSkillRank(2 as any, 'skill:esconderse' as any, 1);
    skillStore.setSkillRank(3 as any, 'skill:escuchar' as any, 1);

    const { result } = renderHook(() => useResumenViewModel());
    const labels = result.current.skills.map((s) => s.skillLabel);
    const sorted = [...labels].sort((a, b) => a.localeCompare(b));

    expect(labels).toEqual(sorted);
    expect(
      result.current.skills.find((s) => s.skillId === 'skill:esconderse'),
    ).toMatchObject({
      allocationLabel: 'N1 +4, N2 +1',
      allocations: [
        { label: 'N1 +4', level: 1, ranks: 4 },
        { label: 'N2 +1', level: 2, ranks: 1 },
      ],
      skillLabel: 'Esconderse',
    });
    expect(
      result.current.skills.find((s) => s.skillId === 'skill:escuchar'),
    ).toMatchObject({
      allocationLabel: 'N3 +1',
      allocations: [{ label: 'N3 +1', level: 3, ranks: 1 }],
      skillLabel: 'Escuchar',
    });
  });
});
