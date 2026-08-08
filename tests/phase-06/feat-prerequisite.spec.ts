import { describe, expect, it } from 'vitest';
import { compiledFeatCatalog } from '@planner/data/compiled-feats';
import { compiledClassCatalog } from '@planner/data/compiled-classes';
import {
  evaluateFeatPrerequisites,
  type BuildStateAtLevel,
} from '@rules-engine/feats/feat-prerequisite';

function createBuildState(
  overrides: Partial<BuildStateAtLevel> = {},
): BuildStateAtLevel {
  return {
    abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    bab: 0,
    characterLevel: 1,
    classLevels: {},
    fortitudeSave: 0,
    selectedFeatIds: new Set(),
    skillRanks: {},
    raceId: null,
    activeClassIdAtLevel: null,
    ...overrides,
  };
}

function findFeat(id: string) {
  const feat = compiledFeatCatalog.feats.find((f) => f.id === id);

  if (!feat) {
    throw new Error(`Feat not found: ${id}`);
  }

  return feat;
}

describe('phase 06 feat prerequisite evaluator', () => {
  it('passes ability score check when score meets minimum', () => {
    // feat:ataquepoderoso requires minStr=13
    const feat = findFeat('feat:ataquepoderoso');
    const result = evaluateFeatPrerequisites(
      feat,
      createBuildState({ abilityScores: { str: 13, dex: 10, con: 10, int: 10, wis: 10, cha: 10 } }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(result.met).toBe(true);

    const strCheck = result.checks.find((c) => c.label === 'Fuerza');

    expect(strCheck).toMatchObject({ met: true, required: '13', current: '13' });
  });

  it('fails ability score check when score is below minimum', () => {
    const feat = findFeat('feat:ataquepoderoso');
    const result = evaluateFeatPrerequisites(
      feat,
      createBuildState({ abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 } }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(result.met).toBe(false);

    const strCheck = result.checks.find((c) => c.label === 'Fuerza');

    expect(strCheck).toMatchObject({ met: false, required: '13', current: '10' });
  });

  it('passes BAB check when BAB meets minimum', () => {
    // feat:greatcleave requires minBab=4
    const feat = findFeat('feat:greatcleave');
    const result = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 13, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        bab: 4,
        selectedFeatIds: new Set(['feat:ataquepoderoso', 'feat:cleave']),
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const babCheck = result.checks.find((c) => c.type === 'bab');

    expect(babCheck).toMatchObject({ met: true, required: '+4', current: '+4' });
  });

  it('fails BAB check when BAB is below minimum', () => {
    const feat = findFeat('feat:greatcleave');
    const result = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 13, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        bab: 3,
        selectedFeatIds: new Set(['feat:ataquepoderoso', 'feat:cleave']),
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const babCheck = result.checks.find((c) => c.type === 'bab');

    expect(babCheck).toMatchObject({ met: false, required: '+4', current: '+3' });
    expect(result.met).toBe(false);
  });

  it('passes required feat check when feat is selected', () => {
    // feat:cleave requires requiredFeat1=feat:ataquepoderoso
    const feat = findFeat('feat:cleave');
    const result = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 13, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        selectedFeatIds: new Set(['feat:ataquepoderoso']),
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const featCheck = result.checks.find((c) => c.type === 'feat');

    expect(featCheck).toMatchObject({
      met: true,
      current: '(tomada)',
    });
    expect(result.met).toBe(true);
  });

  it('fails required feat check when feat is not selected', () => {
    const feat = findFeat('feat:cleave');
    const result = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 13, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const featCheck = result.checks.find((c) => c.type === 'feat');

    expect(featCheck).toMatchObject({
      met: false,
      current: '(no tomada)',
    });
    expect(result.met).toBe(false);
  });

  it('passes orReqFeats check when at least one feat is met', () => {
    // feat:impcritclub has orReqFeats with weapon proficiency options
    const feat = findFeat('feat:impcritclub');
    const result = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        bab: 8,
        selectedFeatIds: new Set(['feat:competenciaarmassimples']),
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const orCheck = result.checks.find((c) => c.type === 'or-feats');

    expect(orCheck).toMatchObject({
      met: true,
      current: '(cumplido)',
    });
  });

  it('fails orReqFeats check when none met', () => {
    const feat = findFeat('feat:impcritclub');
    const result = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        bab: 8,
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const orCheck = result.checks.find((c) => c.type === 'or-feats');

    expect(orCheck).toMatchObject({
      met: false,
      current: '(ninguna tomada)',
    });
  });

  it('evaluates combined prerequisites: all met', () => {
    // feat:greatcleave requires minStr=13, minBab=4, requiredFeat1=feat:ataquepoderoso, requiredFeat2=feat:cleave
    const feat = findFeat('feat:greatcleave');
    const result = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 15, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        bab: 5,
        selectedFeatIds: new Set(['feat:ataquepoderoso', 'feat:cleave']),
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(result.met).toBe(true);
    expect(result.checks.every((c) => c.met)).toBe(true);
  });

  it('evaluates combined prerequisites: one fails', () => {
    const feat = findFeat('feat:greatcleave');
    const result = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 15, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        bab: 5,
        selectedFeatIds: new Set(['feat:ataquepoderoso']),
        // Missing feat:cleave
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(result.met).toBe(false);

    const failedChecks = result.checks.filter((c) => !c.met);

    expect(failedChecks.length).toBe(1);
    expect(failedChecks[0]?.type).toBe('feat');
  });

  it('returns empty checks for a feat with no prerequisites', () => {
    const feat = findFeat('feat:alertness');
    const result = evaluateFeatPrerequisites(
      feat,
      createBuildState(),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    // Only preReqEpic: false -> no check generated (epic=false is not a requirement)
    expect(result.met).toBe(true);
    expect(result.checks.length).toBe(0);
  });

  it('marks epic feats as unmet at level 1-16', () => {
    // Find any feat with preReqEpic=true
    const epicFeat = compiledFeatCatalog.feats.find(
      (f) => f.prerequisites.preReqEpic === true,
    );

    expect(epicFeat).toBeDefined();

    if (epicFeat) {
      const result = evaluateFeatPrerequisites(
        epicFeat,
        createBuildState({ characterLevel: 16 }),
        compiledFeatCatalog,
        compiledClassCatalog,
      );

      const epicCheck = result.checks.find((c) => c.type === 'epic');

      expect(epicCheck).toMatchObject({
        label: 'Nivel épico',
        met: false,
        required: 'Nivel 21+',
      });
      expect(result.met).toBe(false);
    }
  });

  it('evaluates max level check correctly', () => {
    // feat:strongsoul has maxLevel=1
    const feat = findFeat('feat:strongsoul');
    const resultL1 = evaluateFeatPrerequisites(
      feat,
      createBuildState({ characterLevel: 1 }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const maxCheckL1 = resultL1.checks.find((c) => c.type === 'max-level');

    expect(maxCheckL1).toMatchObject({
      label: 'Nivel máximo',
      met: true,
      required: '<= 1',
    });

    const resultL2 = evaluateFeatPrerequisites(
      feat,
      createBuildState({ characterLevel: 2 }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const maxCheckL2 = resultL2.checks.find((c) => c.type === 'max-level');

    expect(maxCheckL2).toMatchObject({ met: false, required: '<= 1' });
  });

  it('evaluates dexterity prerequisite', () => {
    // feat:dodge requires minDex=13
    const feat = findFeat('feat:dodge');
    const resultPass = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 10, dex: 14, con: 10, int: 10, wis: 10, cha: 10 },
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(resultPass.met).toBe(true);

    const resultFail = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 10, dex: 12, con: 10, int: 10, wis: 10, cha: 10 },
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(resultFail.met).toBe(false);
  });

  it('backfills Fabricar varita with a level-5 prerequisite', () => {
    const feat = findFeat('feat:feat-craft-wand');

    const resultL4 = evaluateFeatPrerequisites(
      feat,
      createBuildState({ characterLevel: 4 }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );
    const resultL5 = evaluateFeatPrerequisites(
      feat,
      createBuildState({ characterLevel: 5 }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const levelCheckL4 = resultL4.checks.find((c) => c.type === 'level');
    const levelCheckL5 = resultL5.checks.find((c) => c.type === 'level');

    expect(levelCheckL4).toMatchObject({ met: false, required: '5' });
    expect(levelCheckL5).toMatchObject({ met: true, required: '5' });
  });

  it('requires first-level spellcasting for basic spell focus feats', () => {
    const feat = findFeat('feat:spellfocusabj');

    const fighterResult = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 11 },
        characterLevel: 3,
        classLevels: { 'class:fighter': 3 },
        activeClassIdAtLevel: 'class:fighter',
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const sorcererResult = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 11 },
        characterLevel: 3,
        classLevels: { 'class:sorcerer': 3 },
        activeClassIdAtLevel: 'class:sorcerer',
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const spellCheck = fighterResult.checks.find(
      (c) => c.type === 'spell-level',
    );

    expect(spellCheck).toMatchObject({
      met: false,
      required: '1',
      current: '0',
    });
    expect(fighterResult.met).toBe(false);
    expect(sorcererResult.met).toBe(true);
  });

  it('requires actual second-level spellcasting for Potenciar conjuro', () => {
    const feat = findFeat('feat:empower');

    expect(feat.prerequisites.minSpellLevel).toBe(2);

    const wizardLevel2 = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 10, dex: 10, con: 10, int: 12, wis: 10, cha: 10 },
        characterLevel: 2,
        classLevels: { 'class:wizard': 2 },
        activeClassIdAtLevel: 'class:wizard',
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );
    const wizardLevel3 = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 10, dex: 10, con: 10, int: 12, wis: 10, cha: 10 },
        characterLevel: 3,
        classLevels: { 'class:wizard': 3 },
        activeClassIdAtLevel: 'class:wizard',
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(wizardLevel2.checks).toContainEqual(
      expect.objectContaining({
        type: 'spell-level',
        met: false,
        required: '2',
        current: '1',
      }),
    );
    expect(wizardLevel2.met).toBe(false);
    expect(wizardLevel3.checks).toContainEqual(
      expect.objectContaining({
        type: 'spell-level',
        met: true,
        required: '2',
        current: '2',
      }),
    );
    expect(wizardLevel3.met).toBe(true);
  });

  it('keeps the higher metamagic spell-level requirements in compiled data', () => {
    expect(findFeat('feat:maxspell').prerequisites.minSpellLevel).toBe(3);
    expect(findFeat('feat:quicken').prerequisites.minSpellLevel).toBe(4);
  });

  it('does not count spell levels the primary ability cannot cast', () => {
    const feat = findFeat('feat:empower');
    const result = evaluateFeatPrerequisites(
      feat,
      createBuildState({
        abilityScores: { str: 10, dex: 10, con: 10, int: 11, wis: 10, cha: 10 },
        characterLevel: 3,
        classLevels: { 'class:wizard': 3 },
        activeClassIdAtLevel: 'class:wizard',
      }),
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(result.checks).toContainEqual(
      expect.objectContaining({
        type: 'spell-level',
        met: false,
        required: '2',
        current: '1',
      }),
    );
    expect(result.met).toBe(false);
  });
});
