// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { CenterContent } from '@planner/components/shell/center-content';
import { CreationStepper } from '@planner/components/shell/creation-stepper';
import { PlannerShellFrame } from '@planner/components/shell/planner-shell-frame';
import { useCharacterFoundationStore } from '@planner/features/character-foundation/store';
import { useFeatStore } from '@planner/features/feats/store';
import { useLevelProgressionStore } from '@planner/features/level-progression/store';
import { useResumenViewModel } from '@planner/features/summary/resumen-selectors';
import { shellCopyEs } from '@planner/lib/copy/es';
import { usePlannerShellStore } from '@planner/state/planner-shell';

function resetStores() {
  cleanup();
  document.body.innerHTML = '';
  useCharacterFoundationStore.getState().resetFoundation();
  useLevelProgressionStore.getState().resetProgression();
  useFeatStore.getState().resetFeatSelections();
  usePlannerShellStore.setState({
    activeOriginStep: 'race',
    activeLevelSubStep: null,
    activeView: 'creation',
    characterSheetTab: 'stats',
    datasetId: 'dataset:pendiente',
    expandedLevel: null,
    mobileNavOpen: false,
  });
}

describe('Tipo Grid', () => {
  beforeEach(resetStores);
  afterEach(cleanup);

  it('renders its navigation button immediately above Resumen and opens the grid view', () => {
    render(createElement(CreationStepper));

    const gridButton = screen.getByRole('button', {
      name: shellCopyEs.stepper.gridLabel,
    });
    const resumenButton = screen.getByRole('button', {
      name: shellCopyEs.stepper.resumenLabel,
    });

    expect(
      gridButton.compareDocumentPosition(resumenButton) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    fireEvent.click(gridButton);

    expect(usePlannerShellStore.getState().activeView).toBe('grid');
    expect(gridButton).toHaveAttribute('aria-current', 'page');
  });

  it('renders 20 rows with grouped characteristics, saves, feats, and extra columns', () => {
    usePlannerShellStore.getState().setActiveView('grid');
    render(createElement(CenterContent));

    const region = screen.getByRole('region', {
      name: shellCopyEs.grid.tableAria,
    });
    const table = within(region).getByRole('table');

    expect(within(table).getAllByRole('columnheader')).toHaveLength(16);
    expect(table.querySelectorAll('tbody tr')).toHaveLength(20);
    expect(
      within(table).getByRole('columnheader', {
        name: shellCopyEs.grid.columnGroups.abilities,
      }),
    ).toHaveAttribute('colspan', '6');
    expect(
      within(table).getByRole('columnheader', {
        name: shellCopyEs.grid.columnGroups.saves,
      }),
    ).toHaveAttribute('colspan', '3');
    expect(
      within(table).getByRole('columnheader', { name: 'FUE' }),
    ).toBeInTheDocument();
    expect(
      within(table).getByRole('columnheader', {
        name: shellCopyEs.grid.columnGroups.feats,
      }),
    ).toBeInTheDocument();
    expect(
      within(table).getByRole('columnheader', {
        name: shellCopyEs.grid.columnGroups.extra,
      }),
    ).toBeInTheDocument();
  });

  it('shows every selected feat together and class auto-grants as filtered extras', () => {
    useCharacterFoundationStore.getState().setRace('race:human');
    useLevelProgressionStore.getState().setLevelClassId(1, 'class:fighter');
    useFeatStore.getState().setGeneralFeat(1, 'feat:ataquepoderoso');
    useFeatStore.getState().setGeneralFeat(1, 'feat:weapfoclsw', 1);
    useFeatStore.getState().setClassFeat(1, 'feat:derribomejorado');
    usePlannerShellStore.getState().setActiveView('grid');

    render(createElement(CenterContent));

    const firstRow = screen.getAllByRole('row')[2];
    expect(within(firstRow).getByText('Ataque poderoso')).toBeInTheDocument();
    expect(within(firstRow).getByText(/Soltura con un arma/)).toBeInTheDocument();
    expect(within(firstRow).getByText('Derribo mejorado')).toBeInTheDocument();
    expect(
      within(firstRow).getByText(shellCopyEs.grid.martialWeaponProficiency),
    ).toBeInTheDocument();
    expect(within(firstRow).queryByText(/^\(PB\)/)).not.toBeInTheDocument();
  });

  it('projects final attributes for each level from the existing Resumen selector', () => {
    const foundation = useCharacterFoundationStore.getState();
    foundation.setRace('race:human');
    foundation.setAlignment('alignment:true-neutral');
    foundation.setBaseAttribute('str', 16);
    foundation.setBaseAttribute('dex', 12);

    const progression = useLevelProgressionStore.getState();
    progression.setLevelClassId(1, 'class:fighter');
    progression.setLevelAbilityIncrease(4, 'str');

    const { result } = renderHook(() => useResumenViewModel());

    expect(result.current.progression[0].abilityScores.str).toBe(16);
    expect(result.current.progression[0].abilityScores.dex).toBe(12);
    expect(result.current.progression[3].abilityScores.str).toBe(17);
  });

  it('projects Discípulo del Dragón ability increases at their class levels', () => {
    const foundation = useCharacterFoundationStore.getState();
    foundation.setRace('race:human');
    for (const key of ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const) {
      foundation.setBaseAttribute(key, 10);
    }

    const progression = useLevelProgressionStore.getState();
    for (let level = 1; level <= 5; level += 1) {
      progression.setLevelClassId(level as any, 'class:bard');
    }
    for (let level = 6; level <= 15; level += 1) {
      progression.setLevelClassId(level as any, 'class:discipulodedragon');
    }

    const { result } = renderHook(() => useResumenViewModel());

    expect(result.current.progression[6].abilityScores.str).toBe(12);
    expect(result.current.progression[8].abilityScores.str).toBe(14);
    expect(result.current.progression[11].abilityScores.con).toBe(12);
    expect(result.current.progression[13].abilityScores.int).toBe(12);
    expect(result.current.progression[14].abilityScores).toMatchObject({
      str: 18,
      con: 12,
      int: 12,
      cha: 12,
    });
  });

  it('marks Nivel and Clase as sticky context columns for horizontal scrolling', () => {
    usePlannerShellStore.getState().setActiveView('grid');
    const { container } = render(createElement(CenterContent));

    expect(
      container.querySelectorAll('.level-grid-table__sticky-level').length,
    ).toBeGreaterThan(1);
    expect(
      container.querySelectorAll('.level-grid-table__sticky-class').length,
    ).toBeGreaterThan(1);
    expect(container.querySelector('.level-grid-board__scroll')).toHaveAttribute(
      'tabindex',
      '0',
    );
  });

  it('gives the detailed grid the character-sheet column while preserving navigation', () => {
    usePlannerShellStore.getState().setActiveView('grid');
    const { container } = render(createElement(PlannerShellFrame));

    expect(container.querySelector('.planner-shell--grid')).toBeInTheDocument();
    expect(container.querySelector('.planner-layout--grid')).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: shellCopyEs.stepper.heading }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('complementary', { name: 'Hoja de personaje' }),
    ).not.toBeInTheDocument();
  });
});
