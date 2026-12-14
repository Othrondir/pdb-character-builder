// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { useCharacterFoundationStore } from '@planner/features/character-foundation/store';
import { useFeatStore } from '@planner/features/feats/store';
import { ClassPicker } from '@planner/features/level-progression/class-picker';
import { openPlannerLevel } from '@planner/features/level-progression/navigation';
import { useLevelProgressionStore } from '@planner/features/level-progression/store';
import { useSkillStore } from '@planner/features/skills/store';
import { usePlannerShellStore } from '@planner/state/planner-shell';

function setPriorDisguiseRanks(ranks: 3 | 4) {
  const skills = useSkillStore.getState();
  skills.setSkillRank(1, 'skill:disfrazarse', ranks);
  for (const level of [2, 3, 7, 8] as const) {
    skills.setSkillRank(level, 'skill:disfrazarse', 0);
  }
}

function renderAssassin() {
  render(createElement(ClassPicker));
  return screen.getByRole('button', { name: /^Asesino / });
}

describe('Asesino at level 9 after Pícaro 3 / Explorador 3 / Pícaro 2', () => {
  beforeEach(() => {
    const foundation = useCharacterFoundationStore.getState();
    const progression = useLevelProgressionStore.getState();
    const skills = useSkillStore.getState();
    foundation.resetFoundation();
    progression.resetProgression();
    skills.resetSkillAllocations();
    useFeatStore.getState().resetFeatSelections();

    foundation.setRace('race:human');
    foundation.setSubrace('subrace:licantropo');
    foundation.setAlignment('alignment:chaotic-neutral');
    for (const level of [1, 2, 3, 4, 5, 6, 7, 8] as const) {
      const rogue = level < 4 || level > 6;
      progression.setLevelClassId(level, rogue ? 'class:rogue' : 'class:ranger');
      const ranks = level === 1 ? 4 : 1;
      skills.setSkillRank(level, 'skill:esconderse', ranks);
      skills.setSkillRank(level, 'skill:moversesigilosamente', ranks);
      if (rogue) skills.setSkillRank(level, 'skill:disfrazarse', ranks);
    }
    openPlannerLevel(9);
  });
  afterEach(cleanup);

  it('explains why chaotic neutral is blocked despite meeting all three skill requirements', () => {
    const row = renderAssassin();
    expect(row).toBeDisabled();
    expect(within(row).getAllByText('11/8')).toHaveLength(2);
    expect(within(row).getByText('8/4')).toBeInTheDocument();
    const blocker = row.querySelector('[data-requirement-status="unmet"]');
    expect(blocker).toHaveTextContent(/alineamiento maligno/i);
    expect(blocker).toHaveTextContent('Caótico neutral');
    expect(row).toHaveAccessibleDescription(/alineamiento maligno/i);
  });

  it.each(['lawful-evil', 'neutral-evil', 'chaotic-evil'] as const)(
    'selects Asesino and opens skills for %s with exactly four Disfrazarse ranks',
    (alignment) => {
      useCharacterFoundationStore.getState().setAlignment(`alignment:${alignment}`);
      setPriorDisguiseRanks(4);

      const row = renderAssassin();
      expect(row).toBeEnabled();
      expect(within(row).getByText('4/4')).toBeInTheDocument();
      fireEvent.click(row);
      expect(useLevelProgressionStore.getState().levels[8].classId).toBe('class:assassin');
      expect(usePlannerShellStore.getState().activeLevelSubStep).toBe('skills');
    },
  );

  it('does not count Disfrazarse ranks from the level being selected', () => {
    useCharacterFoundationStore.getState().setAlignment('alignment:chaotic-evil');
    setPriorDisguiseRanks(3);
    useSkillStore.getState().setSkillRank(9, 'skill:disfrazarse', 1);

    const row = renderAssassin();
    expect(row).toBeDisabled();
    expect(row).toHaveAccessibleName('Asesino Bloqueada');
    expect(row.querySelector('[data-requirement-status="unmet"]')).toHaveTextContent(
      /Disfrazarse.*3\/4/,
    );
  });
});
