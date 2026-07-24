// @vitest-environment jsdom

/**
 * Quick-260422-g7s — RED spec for prestige gate reachability wiring.
 *
 * Asserts that <ClassPicker /> cables `buildPrestigeGateBuildState` +
 * `getPrestigeDecodedPrereqs` into `reachableAtLevelN`, so that:
 *
 *   - Caballero Arcano uses a Puerta-specific class-level gate: 5 levels of
 *     Mago or 5 levels of Artífice, plus all martial weapon proficiencies.
 *     Tanarukk satisfies the martial requirement racially.
 *
 *   - L1 regression: every prestige row remains disabled; detailed prereq
 *     rows may render, but no prestige row is selectable.
 *
 *   - Fail-closed intact: a prestige class WITHOUT an override in
 *     PRESTIGE_PREREQ_OVERRIDES still falls through to 'Requisitos en revisión'.
 */

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { createElement } from 'react';

import { ClassPicker } from '@planner/features/level-progression/class-picker';
import { useLevelProgressionStore } from '@planner/features/level-progression/store';
import { useCharacterFoundationStore } from '@planner/features/character-foundation/store';
import { useFeatStore } from '@planner/features/feats/store';
import { useSkillStore } from '@planner/features/skills/store';
import { PRESTIGE_PREREQ_OVERRIDES } from '@planner/features/level-progression/prestige-prereq-data';
import type { ProgressionLevel } from '@planner/features/level-progression/progression-fixture';
import type { CanonicalId } from '@rules-engine/contracts/canonical-id';

function setupL9WithClassProgression(classId: CanonicalId): void {
  useCharacterFoundationStore.getState().setRace('race:human' as CanonicalId);
  useCharacterFoundationStore
    .getState()
    .setAlignment('alignment:true-neutral' as CanonicalId);

  for (let level = 1; level <= 8; level += 1) {
    useLevelProgressionStore
      .getState()
      .setLevelClassId(level as ProgressionLevel, classId);
  }

  useLevelProgressionStore.getState().setActiveLevel(9 as ProgressionLevel);
}

function setupL7WithSorcerer6AndMaestroFormasFeats(): void {
  useCharacterFoundationStore.getState().setRace('race:human' as CanonicalId);
  useCharacterFoundationStore
    .getState()
    .setAlignment('alignment:true-neutral' as CanonicalId);

  for (let level = 1; level <= 6; level += 1) {
    useLevelProgressionStore
      .getState()
      .setLevelClassId(level as ProgressionLevel, 'class:sorcerer' as CanonicalId);
  }

  useFeatStore
    .getState()
    .setGeneralFeat(1 as ProgressionLevel, 'feat:alertness' as CanonicalId);
  useFeatStore
    .getState()
    .setGeneralFeat(3 as ProgressionLevel, 'feat:aguante' as CanonicalId);
  useLevelProgressionStore.getState().setActiveLevel(7 as ProgressionLevel);
}

function setupActiveLevelAfterClassLevels(
  classId: CanonicalId,
  classLevelCount: number,
  raceId: CanonicalId = 'race:human' as CanonicalId,
): void {
  useCharacterFoundationStore.getState().setRace(raceId);
  useCharacterFoundationStore
    .getState()
    .setAlignment('alignment:true-neutral' as CanonicalId);

  for (let level = 1; level <= classLevelCount; level += 1) {
    useLevelProgressionStore
      .getState()
      .setLevelClassId(level as ProgressionLevel, classId);
  }

  useLevelProgressionStore
    .getState()
    .setActiveLevel((classLevelCount + 1) as ProgressionLevel);
}

function setupL1Humano(): void {
  useCharacterFoundationStore.getState().setRace('race:human' as CanonicalId);
  useCharacterFoundationStore
    .getState()
    .setAlignment('alignment:true-neutral' as CanonicalId);
  useLevelProgressionStore.getState().setActiveLevel(1 as ProgressionLevel);
}

function setupL7BarbaroForFrenziedBerserker(
  includeIntimidatingRage = true,
): void {
  useCharacterFoundationStore.getState().setRace('race:elf' as CanonicalId);
  useCharacterFoundationStore
    .getState()
    .setAlignment('alignment:true-neutral' as CanonicalId);
  useCharacterFoundationStore.getState().setBaseAttribute('str', 13);

  for (let level = 1; level <= 6; level += 1) {
    useLevelProgressionStore
      .getState()
      .setLevelClassId(
        level as ProgressionLevel,
        'class:barbarian' as CanonicalId,
      );
  }

  useFeatStore
    .getState()
    .setGeneralFeat(
      1 as ProgressionLevel,
      'feat:ataquepoderoso' as CanonicalId,
    );
  useFeatStore
    .getState()
    .setGeneralFeat(3 as ProgressionLevel, 'feat:cleave' as CanonicalId);
  if (includeIntimidatingRage) {
    useFeatStore
      .getState()
      .setGeneralFeat(
        6 as ProgressionLevel,
        'feat:furiaintimidatoria' as CanonicalId,
      );
  }
  useLevelProgressionStore.getState().setActiveLevel(7 as ProgressionLevel);
}

describe('Quick-260422-g7s — ClassPicker prestige reachability cabled to build state + overrides', () => {
  beforeEach(() => {
    cleanup();
    document.body.innerHTML = '';
    useLevelProgressionStore.getState().resetProgression();
    useFeatStore.getState().resetFeatSelections();
    useSkillStore.getState().resetSkillAllocations();
    useCharacterFoundationStore.getState().resetFoundation();
  });
  afterEach(() => cleanup());

  it('L9 con Mago 8 niveles: fila Caballero Arcano NO muestra "Requisitos en revisión" (enriched=true wired)', () => {
    setupL9WithClassProgression('class:wizard' as CanonicalId);
    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:caballero-arcano"]');
    expect(row, 'Caballero Arcano row must exist in prestige section').not.toBeNull();

    // The crux of the wiring fix: with overrides present, the gate must take
    // branch 4 (decoded) instead of branch 3 (unvetted). So the fail-closed
    // 'Requisitos en revisión' copy must NOT appear on this row.
    expect(row?.textContent ?? '').not.toMatch(/Requisitos en revisión/);
  });

  it('L9 con Guerrero 8 niveles: fila Caballero Arcano muestra requisito Mago/Artífice exacto', () => {
    setupL9WithClassProgression('class:fighter' as CanonicalId);
    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:caballero-arcano"]');
    expect(row, 'Caballero Arcano row must exist in prestige section').not.toBeNull();

    expect(row?.textContent ?? '').toMatch(
      /Requiere 5 niveles de Mago o 5 niveles de Artífice/,
    );
  });

  it('Bardo 5 cumple el nivel de lanzador 5 del Bribón Arcano aunque solo lance esfera 2', () => {
    setupActiveLevelAfterClassLevels('class:bard' as CanonicalId, 5);
    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:bribon-arcano"]');
    expect(row, 'Bribón Arcano row must exist at L6').not.toBeNull();

    const casterRequirement = Array.from(
      row?.querySelectorAll<HTMLElement>('[data-requirement-status]') ?? [],
    ).find((requirement) =>
      requirement.textContent?.includes('nivel de lanzador arcano 5'),
    );
    expect(casterRequirement).toBeDefined();
    expect(casterRequirement?.getAttribute('data-requirement-status')).toBe(
      'met',
    );
    expect(row?.textContent ?? '').not.toContain(
      'conjuros arcanos de nivel 5',
    );
  });

  it('Tanarukk con Mago 4: Caballero Arcano sigue bloqueado por nivel de clase', () => {
    setupActiveLevelAfterClassLevels(
      'class:wizard' as CanonicalId,
      4,
      'race:tanarukk' as CanonicalId,
    );
    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:caballero-arcano"]');
    expect(row, 'Caballero Arcano row must exist at L5').not.toBeNull();
    expect(row?.getAttribute('aria-disabled')).toBe('true');
    expect(row?.textContent ?? '').toMatch(
      /Requiere 5 niveles de Mago o 5 niveles de Artífice/,
    );
  });

  it('Tanarukk con Mago 5: Caballero Arcano seleccionable en nivel 6', () => {
    setupActiveLevelAfterClassLevels(
      'class:wizard' as CanonicalId,
      5,
      'race:tanarukk' as CanonicalId,
    );
    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:caballero-arcano"]');
    expect(row, 'Caballero Arcano row must exist at L6').not.toBeNull();
    expect(row?.getAttribute('aria-disabled')).toBe('false');
  });

  it('Tanarukk con Artífice 4: Caballero Arcano sigue bloqueado por nivel de clase', () => {
    setupActiveLevelAfterClassLevels(
      'class:artifice' as CanonicalId,
      4,
      'race:tanarukk' as CanonicalId,
    );
    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:caballero-arcano"]');
    expect(row, 'Caballero Arcano row must exist at L5').not.toBeNull();
    expect(row?.getAttribute('aria-disabled')).toBe('true');
    expect(row?.textContent ?? '').toMatch(
      /Requiere 5 niveles de Mago o 5 niveles de Artífice/,
    );
  });

  it('Tanarukk con Artífice 5: Caballero Arcano seleccionable en nivel 6', () => {
    setupActiveLevelAfterClassLevels(
      'class:artifice' as CanonicalId,
      5,
      'race:tanarukk' as CanonicalId,
    );
    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:caballero-arcano"]');
    expect(row, 'Caballero Arcano row must exist at L6').not.toBeNull();
    expect(row?.getAttribute('aria-disabled')).toBe('false');
  });

  it('Humano con Mago 5: Caballero Arcano sigue bloqueado por competencias marciales', () => {
    setupActiveLevelAfterClassLevels('class:wizard' as CanonicalId, 5);
    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:caballero-arcano"]');
    expect(row, 'Caballero Arcano row must exist at L6').not.toBeNull();
    expect(row?.getAttribute('aria-disabled')).toBe('true');
    expect(row?.textContent ?? '').toMatch(/Requiere dote: Competencia con arma marcial/);
  });

  it('Bárbaro 6 con Furia Intimidatoria cumple la puerta de Berserker frenético en nivel 7', () => {
    setupL7BarbaroForFrenziedBerserker();
    render(createElement(ClassPicker));

    const row = document.querySelector(
      '[data-class-id="class:frenzied-berserker"]',
    );
    expect(row, 'Berserker frenético row must exist at L7').not.toBeNull();
    expect(row?.getAttribute('aria-disabled')).toBe('false');
    const intimidatingRageRequirement = Array.from(
      row?.querySelectorAll<HTMLElement>('[data-requirement-status]') ?? [],
    ).find((requirement) =>
      requirement.textContent?.includes('Furia Intimidatoria'),
    );
    expect(intimidatingRageRequirement).toBeDefined();
    expect(
      intimidatingRageRequirement?.getAttribute('data-requirement-status'),
    ).toBe('met');
  });

  it('Bárbaro 6 sin Furia Intimidatoria mantiene bloqueado Berserker frenético', () => {
    setupL7BarbaroForFrenziedBerserker(false);
    render(createElement(ClassPicker));

    const row = document.querySelector(
      '[data-class-id="class:frenzied-berserker"]',
    );
    expect(row, 'Berserker frenético row must exist at L7').not.toBeNull();
    expect(row?.getAttribute('aria-disabled')).toBe('true');
    const intimidatingRageRequirement = Array.from(
      row?.querySelectorAll<HTMLElement>('[data-requirement-status]') ?? [],
    ).find((requirement) =>
      requirement.textContent?.includes('Furia Intimidatoria'),
    );
    expect(intimidatingRageRequirement).toBeDefined();
    expect(
      intimidatingRageRequirement?.getAttribute('data-requirement-status'),
    ).toBe('unmet');
  });

  it('L1 regresión: toda clase de prestigio sigue deshabilitada', () => {
    setupL1Humano();
    render(createElement(ClassPicker));

    const prestigeSection = document
      .getElementById('class-picker__prestige')
      ?.closest('section');
    const prestigeRows =
      prestigeSection?.querySelectorAll('[data-class-id^="class:"]') ?? [];
    const caballeroRow = document.querySelector(
      '[data-class-id="class:caballero-arcano"]',
    );
    expect(caballeroRow, 'Caballero Arcano row must exist at L1').not.toBeNull();
    expect(caballeroRow?.getAttribute('aria-disabled')).toBe('true');
    // Sanity: there is more than one prestige row rendered.
    expect(prestigeRows.length).toBeGreaterThan(1);
    for (const row of Array.from(prestigeRows)) {
      expect(row.getAttribute('aria-disabled')).toBe('true');
    }
  });

  it('L9 con Guerrero 8 niveles: prestige SIN override sigue cayendo a "Requisitos en revisión"', () => {
    setupL9WithClassProgression('class:fighter' as CanonicalId);
    render(createElement(ClassPicker));

    // Pick any prestige row currently rendered whose canonical id is NOT in
    // PRESTIGE_PREREQ_OVERRIDES — that row must still fail-closed via branch 3.
    const prestigeSectionHeading = document.getElementById('class-picker__prestige');
    const prestigeSection = prestigeSectionHeading?.closest('section');
    expect(prestigeSection, 'Prestige section must exist').not.toBeNull();

    const rows = prestigeSection?.querySelectorAll('[data-class-id]') ?? [];
    expect(rows.length).toBeGreaterThan(0);

    const overrideIds = new Set(Object.keys(PRESTIGE_PREREQ_OVERRIDES));
    const unoverriddenRow = Array.from(rows).find((row) => {
      const id = row.getAttribute('data-class-id') ?? '';
      return !overrideIds.has(id);
    });

    if (!unoverriddenRow) {
      // If every rendered prestige class has an override, there is no
      // fail-closed path to verify in this scenario — the rules-engine
      // fixture spec still locks the branch-3 semantics directly.
      // eslint-disable-next-line no-console
      console.warn(
        'No un-overridden prestige class rendered at L9; fail-closed branch locked by rules-engine fixture spec.',
      );
      return;
    }

    expect(unoverriddenRow.textContent ?? '').toMatch(/Requisitos en revisión/);
  });

  // ----------------------------------------------------------------------
  // Quick-260422-h9k — integration coverage for the 3 new overrides
  // (class:harper-arcane / class:campeondivino / class:weaponmaster). These cases
  // depend on PRESTIGE_PREREQ_OVERRIDES containing the new entries; they
  // FAIL in RED (plan Task 1) and PASS in GREEN (plan Task 2).
  //
  // Warlock + Swashbuckler are deliberately OUT OF SCOPE (see 260422-h9k-
  // PLAN.md <objective>). Both stay fail-closed to 'Requisitos en revisión'
  // until a future cross-package plan introduces BlockerKind 'server-gate'.
  // ----------------------------------------------------------------------

  it('L9 con Guerrero 8 niveles: fila class:harper-arcane muestra blocker específico (no "Requisitos en revisión")', () => {
    setupL9WithClassProgression('class:fighter' as CanonicalId);
    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:harper-arcane"]');
    expect(row, 'Agente Custodio row must exist in prestige section').not.toBeNull();

    const text = row?.textContent ?? '';
    expect(text).not.toMatch(/Requisitos en revisión/);
    // At least one of the expected templated blockers surfaces on the row
    // (first blocker drives the visible reason, so we accept any of the
    // 5 unmet requirements rendered by reachableAtLevelN branch 4).
    expect(text).toMatch(
      /Requiere 6 rangos de Engañar|Requiere 4 rangos de Buscar|Requiere 6 rangos de Saber \(otros\)|Requiere dote: Alerta|Requiere dote: Voluntad de hierro/,
    );
  });

  it('L9 con Guerrero 8 niveles: Adepto Sombrio Arcano no pide Clérigo, Divino sí', () => {
    setupL9WithClassProgression('class:fighter' as CanonicalId);
    render(createElement(ClassPicker));

    const arcaneRow = document.querySelector(
      '[data-class-id="class:shadowadept-arcane"]',
    );
    const divineRow = document.querySelector(
      '[data-class-id="class:shadowadept-divine"]',
    );
    expect(arcaneRow, 'Adepto Sombrio Arcano row must exist').not.toBeNull();
    expect(divineRow, 'Adepto Sombrio Divino row must exist').not.toBeNull();

    const arcaneText = arcaneRow?.textContent ?? '';
    const divineText = divineRow?.textContent ?? '';
    expect(arcaneText).not.toMatch(/Clérigo/);
    expect(arcaneText).toMatch(/Requiere lanzar conjuros arcanos de nivel 3/);
    expect(divineText).toMatch(/Requiere 5 niveles de Clérigo/);
  });

  it('L9 con Guerrero 8 niveles: fila class:campeondivino muestra blocker templateado (no "Requisitos en revisión")', () => {
    setupL9WithClassProgression('class:fighter' as CanonicalId);
    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:campeondivino"]');
    expect(row, 'Campeón divino row must exist in prestige section').not.toBeNull();

    const text = row?.textContent ?? '';
    expect(text).not.toMatch(/Requisitos en revisión/);
    // Guerrero 8 has BAB 8 ≥ 7 (minBab satisfied). No Weapon Focus feat is
    // auto-granted at L1-L8 for a vanilla fighter, so feat-or fires first
    // in blockers[] and its label drives the visible reason. Accept either
    // the BAB copy (if computation diverges) or the feat-or copy — both are
    // valid branch-4 templated labels (distinct from branch-3 fail-closed).
    expect(text).toMatch(
      /Requiere BAB ≥ 7|Requiere una de estas dotes: /,
    );
  });

  it('L9 con Guerrero 4 + Hechicero 4: fila class:weaponmaster muestra blocker específico (no "Requisitos en revisión")', () => {
    // Custom multiclass setup: Guerrero L1-L4 + Hechicero L5-L8, active L9.
    useCharacterFoundationStore.getState().setRace('race:human' as CanonicalId);
    useCharacterFoundationStore
      .getState()
      .setAlignment('alignment:true-neutral' as CanonicalId);
    for (let level = 1; level <= 4; level += 1) {
      useLevelProgressionStore
        .getState()
        .setLevelClassId(level as ProgressionLevel, 'class:fighter' as CanonicalId);
    }
    for (let level = 5; level <= 8; level += 1) {
      useLevelProgressionStore
        .getState()
        .setLevelClassId(level as ProgressionLevel, 'class:sorcerer' as CanonicalId);
    }
    useLevelProgressionStore.getState().setActiveLevel(9 as ProgressionLevel);

    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:weaponmaster"]');
    expect(row, 'Maestro de armas row must exist in prestige section').not.toBeNull();

    const text = row?.textContent ?? '';
    expect(text).not.toMatch(/Requisitos en revisión/);
    // First unmet requirement drives the visible reason. With Guerrero 4 +
    // Hechicero 4: BAB = 4 + floor(4/2) = 6 ≥ 5 (satisfied), and neither
    // class auto-grants Intimidar ranks / dodge / mobility / pericia en
    // combate / whirlwind / weapon focus. Gate pushes blockers in order
    // (bab skipped) skill-rank → feats → feat-or. Accept any templated
    // label from that list.
    expect(text).toMatch(
      /Requiere 4 rangos de Intimidar|Requiere dote: Esquiva|Requiere dote: Movilidad|Requiere dote: Pericia en combate|Requiere dote: Ataque de torbellino|Requiere una de estas dotes: /,
    );
  });

  it('L7 con Hechicero 6 + Alerta + Aguante: Maestro de múltiples formas queda seleccionable', () => {
    setupL7WithSorcerer6AndMaestroFormasFeats();
    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:maestro-formas"]');
    expect(
      row,
      'Maestro de múltiples formas row must exist in prestige section',
    ).not.toBeNull();

    const text = row?.textContent ?? '';
    expect(text).not.toMatch(/Requisitos en revisión/);
    expect(text).toMatch(/6 niveles de Hechicero/);
    expect(row?.getAttribute('aria-disabled')).toBe('false');
  });

  it('L7 con Hechicero 6: Cambiante marca conjuros de nivel 3 como cumplido', () => {
    setupL7WithSorcerer6AndMaestroFormasFeats();
    render(createElement(ClassPicker));

    const row = document.querySelector('[data-class-id="class:shifter"]');
    expect(row, 'Cambiante row must exist in prestige section').not.toBeNull();

    const spellRequirement = Array.from(
      row?.querySelectorAll('[data-requirement-status]') ?? [],
    ).find((requirement) =>
      (requirement.textContent ?? '').includes(
        'Requiere lanzar conjuros de nivel 3',
      ),
    );

    expect(spellRequirement).not.toBeUndefined();
    expect(spellRequirement?.getAttribute('data-requirement-status')).toBe('met');
    expect(spellRequirement?.textContent ?? '').toContain('3/3');
  });
});
