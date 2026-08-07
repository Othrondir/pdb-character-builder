// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { AttributesBoard } from '@planner/features/character-foundation/attributes-board';
import { InitialClassBoard } from '@planner/features/character-foundation/initial-class-board';
import { OriginBoard } from '@planner/features/character-foundation/origin-board';
import {
  selectAttributeBudgetSnapshot,
  selectStartingClassAbilityMinimum,
} from '@planner/features/character-foundation/selectors';
import { useCharacterFoundationStore } from '@planner/features/character-foundation/store';
import { BASE_CLASS_ALLOWLIST } from '@planner/features/level-progression/class-fixture';
import { useLevelProgressionStore } from '@planner/features/level-progression/store';
import { usePlannerShellStore } from '@planner/state/planner-shell';
import type { CanonicalId } from '@rules-engine/contracts/canonical-id';

const CASTER_BASE_CLASS_IDS = [
  'class:bard',
  'class:cleric',
  'class:druid',
  'class:paladin',
  'class:ranger',
  'class:sorcerer',
  'class:wizard',
  'class:warlock',
  'class:almapredilecta',
  'class:paladin-antiguos',
  'class:paladin-oscuro',
  'class:paladin-vengador',
  'class:artifice',
] as const satisfies ReadonlyArray<CanonicalId>;

function primeOrigin(raceId: CanonicalId = 'race:human') {
  const foundation = useCharacterFoundationStore.getState();
  foundation.setRace(raceId);
  foundation.setAlignment('alignment:true-neutral');
}

describe('Phase 18 — clase inicial antes de atributos', () => {
  beforeEach(() => {
    cleanup();
    useCharacterFoundationStore.getState().resetFoundation();
    useLevelProgressionStore.getState().resetProgression();
    usePlannerShellStore.setState({
      activeOriginStep: 'class',
      activeLevelSubStep: null,
      activeView: 'creation',
      expandedLevel: null,
    });
  });

  afterEach(() => cleanup());

  it('deriva el mínimo 11 de todas las clases básicas lanzadoras y no de las demás', () => {
    primeOrigin();
    const racialModifiers = useCharacterFoundationStore.getState().racialModifiers;

    for (const classId of BASE_CLASS_ALLOWLIST) {
      const requirement = selectStartingClassAbilityMinimum(
        classId,
        racialModifiers,
      );
      expect(requirement !== null, classId).toBe(
        CASTER_BASE_CLASS_IDS.includes(classId),
      );
      if (requirement) {
        expect(requirement.minimumFinalScore).toBe(11);
      }
    }
  });

  it('ajusta el mínimo base para que el total racial siga siendo 11', () => {
    primeOrigin('race:halforc');

    expect(
      selectStartingClassAbilityMinimum(
        'class:wizard',
        useCharacterFoundationStore.getState().racialModifiers,
      ),
    ).toMatchObject({
      ability: 'int',
      minimumBaseScore: 13,
      minimumFinalScore: 11,
    });
  });

  it('al elegir Mago reserva INT 11 y abre Atributos', () => {
    primeOrigin();
    render(createElement(InitialClassBoard));

    fireEvent.click(document.querySelector('[data-class-id="class:wizard"]')!);

    expect(useLevelProgressionStore.getState().levels[0]?.classId).toBe(
      'class:wizard',
    );
    expect(useCharacterFoundationStore.getState().baseAttributes.int).toBe(11);
    expect(usePlannerShellStore.getState().activeOriginStep).toBe('attributes');
  });

  it('confirma Alineamiento hacia Clase, no hacia Atributos', () => {
    primeOrigin();
    render(createElement(OriginBoard, { activeStep: 'alignment' }));

    fireEvent.click(screen.getByRole('button', { name: /^Aceptar$/ }));

    expect(usePlannerShellStore.getState().activeOriginStep).toBe('class');
  });

  it('no reserva atributos para una clase básica no lanzadora', () => {
    primeOrigin();
    render(createElement(InitialClassBoard));

    fireEvent.click(document.querySelector('[data-class-id="class:fighter"]')!);

    expect(useCharacterFoundationStore.getState().baseAttributes).toEqual({
      str: 8,
      dex: 8,
      con: 8,
      int: 8,
      wis: 8,
      cha: 8,
    });
  });

  it('bloquea un snapshot manipulado por debajo del mínimo de la clase inicial', () => {
    primeOrigin();
    const foundation = useCharacterFoundationStore.getState();

    expect(selectAttributeBudgetSnapshot(foundation, 'class:wizard').status).toBe(
      'illegal',
    );
    expect(
      selectAttributeBudgetSnapshot(foundation, 'class:wizard').issues.some(
        (issue) =>
          issue.affectedIds.includes('rule:starting-class-ability-int'),
      ),
    ).toBe(true);
  });

  it('impide reducir la característica de lanzamiento por debajo del mínimo', () => {
    primeOrigin();
    useLevelProgressionStore
      .getState()
      .setLevelClassId(1, 'class:wizard');
    useCharacterFoundationStore.getState().setBaseAttribute('int', 11);
    usePlannerShellStore.setState({ activeOriginStep: 'attributes' });

    render(createElement(AttributesBoard));

    expect(screen.getByRole('button', { name: 'Reducir Inteligencia' })).toBeDisabled();
    expect(screen.queryByText('Mínimo de clase: 11')).not.toBeInTheDocument();
  });
});
