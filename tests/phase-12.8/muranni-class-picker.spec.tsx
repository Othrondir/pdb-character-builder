// @vitest-environment jsdom

import { cleanup, render } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { useCharacterFoundationStore } from '@planner/features/character-foundation/store';
import { useFeatStore } from '@planner/features/feats/store';
import { ClassPicker } from '@planner/features/level-progression/class-picker';
import type { ProgressionLevel } from '@planner/features/level-progression/progression-fixture';
import { useLevelProgressionStore } from '@planner/features/level-progression/store';
import { useSkillStore } from '@planner/features/skills/store';
import type { CanonicalId } from '@rules-engine/contracts/canonical-id';

function level(value: number): ProgressionLevel {
  return value as ProgressionLevel;
}

function id(value: string): CanonicalId {
  return value as CanonicalId;
}

function resetStores() {
  cleanup();
  document.body.innerHTML = '';
  useCharacterFoundationStore.getState().resetFoundation();
  useFeatStore.getState().resetFeatSelections();
  useLevelProgressionStore.getState().resetProgression();
  useSkillStore.getState().resetSkillAllocations();
}

function setupEligibleMuranniAtLevel6() {
  useCharacterFoundationStore.getState().setRace(id('race:human'));
  useCharacterFoundationStore
    .getState()
    .setAlignment(id('alignment:true-neutral'));

  for (let currentLevel = 1; currentLevel <= 5; currentLevel += 1) {
    useLevelProgressionStore
      .getState()
      .setLevelClassId(level(currentLevel), id('class:barbarian'));
    useSkillStore
      .getState()
      .setSkillRank(level(currentLevel), id('skill:supervivencia'), 1);
    useSkillStore
      .getState()
      .setSkillRank(level(currentLevel), id('skill:montar'), 1);
  }

  useSkillStore.getState().setSkillRank(level(1), id('skill:intimidar'), 4);
  for (let currentLevel = 2; currentLevel <= 5; currentLevel += 1) {
    useSkillStore
      .getState()
      .setSkillRank(level(currentLevel), id('skill:intimidar'), 1);
  }

  useFeatStore
    .getState()
    .setClassFeat(level(1), id('feat:barbarianrage'));
  useLevelProgressionStore.getState().setActiveLevel(level(6));
}

describe('Phase 12.8 — Señor de guerra Muranni prestige selection', () => {
  beforeEach(resetStores);
  afterEach(cleanup);

  it('recognizes 5 cumulative Supervivencia ranks assigned across prior levels', () => {
    setupEligibleMuranniAtLevel6();

    render(createElement(ClassPicker));

    const row = document.querySelector<HTMLButtonElement>(
      '[data-class-id="class:orc-warlord"]',
    );
    if (!row) {
      throw new Error('Expected Señor de guerra Muranni row to render');
    }

    const survivalRequirement = Array.from(
      row.querySelectorAll<HTMLElement>('.class-picker__requirement'),
    ).find((item) => item.textContent?.includes('Supervivencia'));

    expect(survivalRequirement?.dataset.requirementStatus).toBe('met');
    expect(survivalRequirement?.textContent).toContain('5/5');
    expect(row.disabled).toBe(false);
    expect(row.getAttribute('aria-disabled')).toBe('false');
  });
});
