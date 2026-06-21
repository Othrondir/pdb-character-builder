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
import { useCharacterFoundationStore } from '@planner/features/character-foundation/store';
import { useLevelProgressionStore } from '@planner/features/level-progression/store';
import { useResumenViewModel } from '@planner/features/summary/resumen-selectors';
import { shellCopyEs } from '@planner/lib/copy/es';
import { usePlannerShellStore } from '@planner/state/planner-shell';

function resetStores() {
  cleanup();
  document.body.innerHTML = '';
  useCharacterFoundationStore.getState().resetFoundation();
  useLevelProgressionStore.getState().resetProgression();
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

  it('renders 20 rows and the agreed 14-column contract', () => {
    usePlannerShellStore.getState().setActiveView('grid');
    render(createElement(CenterContent));

    const region = screen.getByRole('region', {
      name: shellCopyEs.grid.tableAria,
    });
    const table = within(region).getByRole('table');

    expect(within(table).getAllByRole('columnheader')).toHaveLength(14);
    expect(table.querySelectorAll('tbody tr')).toHaveLength(20);
    expect(within(table).getByRole('columnheader', { name: 'FUE' })).toBeInTheDocument();
    expect(
      within(table).getByRole('columnheader', {
        name: shellCopyEs.resumen.columnLabels.generalFeat,
      }),
    ).toBeInTheDocument();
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
});
