import { describe, expect, it } from 'vitest';
import { compiledFeatCatalog } from '@planner/data/compiled-feats';
import { compiledClassCatalog } from '@planner/data/compiled-classes';
import {
  determineFeatSlots,
  getEligibleFeats,
} from '@rules-engine/feats/feat-eligibility';
import type { CanonicalId } from '@rules-engine/contracts/canonical-id';
import type { BuildStateAtLevel } from '@rules-engine/feats/feat-prerequisite';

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

describe('phase 06 feat slot determination', () => {
  it('grants a general feat slot at character level 1', () => {
    const slots = determineFeatSlots(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:fighter': 1 },
        activeClassIdAtLevel: 'class:fighter',
      }),
      compiledFeatCatalog.classFeatLists,
    );

    expect(slots.generalFeatSlot).toBe(true);
  });

  it('does not grant a general feat slot at character level 2', () => {
    const slots = determineFeatSlots(
      createBuildState({
        characterLevel: 2,
        classLevels: { 'class:fighter': 2 },
        activeClassIdAtLevel: 'class:fighter',
      }),
      compiledFeatCatalog.classFeatLists,
    );

    expect(slots.generalFeatSlot).toBe(false);
  });

  it('grants a general feat slot at character level 3', () => {
    const slots = determineFeatSlots(
      createBuildState({
        characterLevel: 3,
        classLevels: { 'class:fighter': 3 },
        activeClassIdAtLevel: 'class:fighter',
      }),
      compiledFeatCatalog.classFeatLists,
    );

    expect(slots.generalFeatSlot).toBe(true);
  });

  it('grants general feat slots at levels 6, 9, 12, 15, 18', () => {
    for (const level of [6, 9, 12, 15, 18]) {
      const slots = determineFeatSlots(
        createBuildState({
          characterLevel: level,
          classLevels: { 'class:fighter': level },
          activeClassIdAtLevel: 'class:fighter',
        }),
        compiledFeatCatalog.classFeatLists,
      );

      expect(slots.generalFeatSlot).toBe(true);
    }
  });

  it('detects auto-granted feats for barbarian at class level 1 (list=3)', () => {
    const slots = determineFeatSlots(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:barbarian': 1 },
        activeClassIdAtLevel: 'class:barbarian',
      }),
      compiledFeatCatalog.classFeatLists,
    );

    // Barbarian auto-grants several feats at class level 1 (list=3, grantedOnLevel=1)
    expect(slots.autoGrantedFeatIds.length).toBeGreaterThan(0);
    // Some known barbarian auto-grants: derribo, desarme, embestida, etc.
    expect(slots.autoGrantedFeatIds).toContain('feat:derribo');
  });

  it('offers Intimidating Rage in the Barbarian general-feat pool once Rage is auto-granted', () => {
    const result = getEligibleFeats(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:barbarian': 1 },
        activeClassIdAtLevel: 'class:barbarian',
      }),
      'class:barbarian',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      result.generalFeats.some(
        (feat) => feat.id === 'feat:furiaintimidatoria',
      ),
    ).toBe(true);
  });

  it('returns no auto-granted feats for a null classId', () => {
    const slots = determineFeatSlots(
      createBuildState({
        characterLevel: 1,
        classLevels: {},
        activeClassIdAtLevel: null,
      }),
      compiledFeatCatalog.classFeatLists,
    );

    expect(slots.autoGrantedFeatIds).toEqual([]);
    expect(slots.classBonusFeatSlot).toBe(false);
  });

  it('does not grant Brujo class bonus feat slots for invocation unlock levels', () => {
    for (const classLevel of [1, 6, 11, 16]) {
      const slots = determineFeatSlots(
        createBuildState({
          characterLevel: classLevel,
          classLevels: { 'class:warlock': classLevel },
          activeClassIdAtLevel: 'class:warlock',
        }),
        compiledFeatCatalog.classFeatLists,
      );

      expect(slots.classBonusFeatSlot).toBe(false);
    }
  });

  it('does not grant Brujo class bonus feat slots between unlock levels either', () => {
    for (const classLevel of [2, 5, 10, 15]) {
      const slots = determineFeatSlots(
        createBuildState({
          characterLevel: classLevel,
          classLevels: { 'class:warlock': classLevel },
          activeClassIdAtLevel: 'class:warlock',
        }),
        compiledFeatCatalog.classFeatLists,
      );

      expect(slots.classBonusFeatSlot).toBe(false);
    }
  });

  it('treats list=2 OnMenu=false rows as manual class choices, not auto-grants', () => {
    const slots = determineFeatSlots(
      createBuildState({
        characterLevel: 8,
        classLevels: { 'class:weaponmaster': 1 },
        activeClassIdAtLevel: 'class:weaponmaster',
      }),
      compiledFeatCatalog.classFeatLists,
    );

    expect(slots.classBonusFeatSlot).toBe(true);
    expect(slots.autoGrantedFeatIds).not.toContain(
      'feat:feat-weapon-of-choice-longsword',
    );
  });

  it('grants MDA its weapon choice at class level 1 but no empty class slot at class level 2', () => {
    const weaponMaster = compiledClassCatalog.classes.find(
      (c) => c.id === 'class:weaponmaster',
    )!;
    const level1 = determineFeatSlots(
      createBuildState({
        characterLevel: 7,
        classLevels: { 'class:weaponmaster': 1 },
        activeClassIdAtLevel: 'class:weaponmaster',
      }),
      compiledFeatCatalog.classFeatLists,
      weaponMaster,
    );
    const level2 = determineFeatSlots(
      createBuildState({
        characterLevel: 8,
        classLevels: { 'class:weaponmaster': 2 },
        activeClassIdAtLevel: 'class:weaponmaster',
      }),
      compiledFeatCatalog.classFeatLists,
      weaponMaster,
    );

    expect(level1.classBonusFeatSlot).toBe(true);
    expect(level1.autoGrantedFeatIds).toContain('feat:feat-ki-damage');
    expect(level2.classBonusFeatSlot).toBe(false);
  });

  it('does not invent pre-epic class bonus feat slots for Espadachín', () => {
    const swashbuckler = compiledClassCatalog.classes.find(
      (c) => c.id === 'class:swashbuckler',
    )!;

    for (let classLevel = 1; classLevel <= 16; classLevel++) {
      const slots = determineFeatSlots(
        createBuildState({
          characterLevel: classLevel,
          classLevels: { 'class:swashbuckler': classLevel },
          activeClassIdAtLevel: 'class:swashbuckler',
        }),
        compiledFeatCatalog.classFeatLists,
        swashbuckler,
      );

      expect(slots.classBonusFeatSlot, `Espadachín ${classLevel}`).toBe(false);
    }
  });
});

describe('phase 06 feat eligibility filtering', () => {
  it.each([
    { classId: 'class:cleric', classLevel: 1, ownsTurnUndead: false },
    { classId: 'class:paladin', classLevel: 4, ownsTurnUndead: false },
    { classId: 'class:teurgo', classLevel: 1, ownsTurnUndead: true },
    { classId: 'class:almapredilecta', classLevel: 1, ownsTurnUndead: true },
    { classId: 'class:paladin-antiguos', classLevel: 4, ownsTurnUndead: false },
    { classId: 'class:paladin-oscuro', classLevel: 4, ownsTurnUndead: false },
    { classId: 'class:paladin-vengador', classLevel: 4, ownsTurnUndead: false },
  ] as const)(
    'offers Poder divino and Escudo divino to an authorized $classId build with their prerequisites',
    ({ classId, classLevel, ownsTurnUndead }) => {
      const result = getEligibleFeats(
        createBuildState({
          abilityScores: {
            str: 13,
            dex: 10,
            con: 10,
            int: 10,
            wis: 10,
            cha: 13,
          },
          bab: classLevel,
          characterLevel: 6,
          classLevels: { [classId]: classLevel },
          selectedFeatIds: new Set([
            'feat:ataquepoderoso',
            ...(ownsTurnUndead ? ['feat:turnundead'] : []),
          ]),
          activeClassIdAtLevel: classId,
        }),
        classId,
        classLevel,
        compiledFeatCatalog,
        compiledClassCatalog,
      );
      const ids = new Set(result.generalFeats.map((feat) => feat.id));

      expect(ids.has('feat:divinemight')).toBe(true);
      expect(ids.has('feat:divineshield')).toBe(true);
    },
  );

  it('does not expose restricted divine feats to an unauthorized class even when prerequisites are owned', () => {
    const result = getEligibleFeats(
      createBuildState({
        abilityScores: {
          str: 13,
          dex: 10,
          con: 10,
          int: 10,
          wis: 10,
          cha: 13,
        },
        bab: 6,
        characterLevel: 6,
        classLevels: { 'class:fighter': 6 },
        selectedFeatIds: new Set([
          'feat:ataquepoderoso',
          'feat:turnundead',
        ]),
        activeClassIdAtLevel: 'class:fighter',
      }),
      'class:fighter',
      6,
      compiledFeatCatalog,
      compiledClassCatalog,
    );
    const ids = new Set(result.generalFeats.map((feat) => feat.id));

    expect(ids.has('feat:divinemight')).toBe(false);
    expect(ids.has('feat:divineshield')).toBe(false);
  });

  it.each([
    {
      classLevel: 3,
      selectedFeatIds: new Set(['feat:ataquepoderoso']),
      missing: 'Expulsar muertos vivientes',
    },
    {
      classLevel: 4,
      selectedFeatIds: new Set<string>(),
      missing: 'Ataque poderoso',
    },
  ])('keeps divine feats blocked while $missing is missing', ({
    classLevel,
    selectedFeatIds,
  }) => {
    const result = getEligibleFeats(
      createBuildState({
        abilityScores: {
          str: 13,
          dex: 10,
          con: 10,
          int: 10,
          wis: 10,
          cha: 13,
        },
        bab: classLevel,
        characterLevel: classLevel,
        classLevels: { 'class:paladin': classLevel },
        selectedFeatIds,
        activeClassIdAtLevel: 'class:paladin',
      }),
      'class:paladin',
      classLevel,
      compiledFeatCatalog,
      compiledClassCatalog,
    );
    const ids = new Set(result.generalFeats.map((feat) => feat.id));

    expect(ids.has('feat:divinemight')).toBe(false);
    expect(ids.has('feat:divineshield')).toBe(false);
  });

  it('includes feats with no prerequisites in eligible list', () => {
    const result = getEligibleFeats(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:fighter': 1 },
      }),
      'class:fighter',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    // feat:alertness has no real prerequisites (just preReqEpic: false)
    const alertness = result.generalFeats.find((f) => f.id === 'feat:alertness');

    expect(alertness).toBeDefined();
  });

  it('includes Combate con dos armas in level-1 general feats despite passive list=0/list=1 source rows', () => {
    for (const classId of ['class:barbarian', 'class:warlock'] as const) {
      const result = getEligibleFeats(
        createBuildState({
          characterLevel: 1,
          classLevels: { [classId]: 1 },
          activeClassIdAtLevel: classId,
        }),
        classId,
        1,
        compiledFeatCatalog,
        compiledClassCatalog,
      );

      expect(
        result.generalFeats.some((f) => f.id === 'feat:twoweap'),
        classId,
      ).toBe(true);
    }
  });

  it('includes bard-specific song feats as Bardo general feat choices', () => {
    const result = getEligibleFeats(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:bard': 1 },
        activeClassIdAtLevel: 'class:bard',
      }),
      'class:bard',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );
    const generalFeatIds = new Set(result.generalFeats.map((f) => f.id));

    expect(generalFeatIds.has('feat:extramusic')).toBe(true);
    expect(generalFeatIds.has('feat:lingeringsong')).toBe(true);
    expect(generalFeatIds.has('feat:feat-curse-song')).toBe(true);
  });

  it('gates custom Bardo song feats by Bardo level and Interpretar ranks', () => {
    const locked = getEligibleFeats(
      createBuildState({
        characterLevel: 10,
        classLevels: { 'class:bard': 10 },
        activeClassIdAtLevel: 'class:bard',
      }),
      'class:bard',
      10,
      compiledFeatCatalog,
      compiledClassCatalog,
    );
    const unlocked = getEligibleFeats(
      createBuildState({
        characterLevel: 10,
        classLevels: { 'class:bard': 10 },
        activeClassIdAtLevel: 'class:bard',
        skillRanks: { 'skill:interpretar': 13 },
      }),
      'class:bard',
      10,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      locked.generalFeats.some((f) => f.id === 'feat:bardo-cancionjebkiah'),
    ).toBe(false);
    expect(
      unlocked.generalFeats.some((f) => f.id === 'feat:bardo-cancionjebkiah'),
    ).toBe(true);
    expect(
      unlocked.generalFeats.some((f) => f.id === 'feat:bardo-cancionmilcantes'),
    ).toBe(true);
    expect(
      unlocked.generalFeats.some((f) => f.id === 'feat:bardo-cancionmirlac'),
    ).toBe(true);
  });

  it('excludes feats when prerequisites are not met', () => {
    // feat:cleave requires minStr=13 and requiredFeat1=feat:ataquepoderoso
    const result = getEligibleFeats(
      createBuildState({
        abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        characterLevel: 1,
        classLevels: { 'class:fighter': 1 },
      }),
      'class:fighter',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const cleave = result.generalFeats.find((f) => f.id === 'feat:cleave');

    expect(cleave).toBeUndefined();
  });

  it('includes feat when all prerequisites are met', () => {
    const result = getEligibleFeats(
      createBuildState({
        abilityScores: { str: 13, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        characterLevel: 1,
        classLevels: { 'class:fighter': 1 },
        selectedFeatIds: new Set(['feat:ataquepoderoso']),
      }),
      'class:fighter',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const cleave = result.generalFeats.find((f) => f.id === 'feat:cleave');

    expect(cleave).toBeDefined();
  });

  it('offers the matching MDA weapon choice when the corresponding weapon focus is owned', () => {
    const result = getEligibleFeats(
      createBuildState({
        bab: 6,
        characterLevel: 7,
        classLevels: { 'class:fighter': 6, 'class:weaponmaster': 1 },
        selectedFeatIds: new Set(['feat:weapfoclsw']),
        activeClassIdAtLevel: 'class:weaponmaster',
      }),
      'class:weaponmaster',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      result.classBonusFeats.some(
        (feat) => feat.id === 'feat:feat-weapon-of-choice-longsword',
      ),
    ).toBe(true);
  });

  it('excludes already-selected feats from eligible list', () => {
    const result = getEligibleFeats(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:fighter': 1 },
        selectedFeatIds: new Set(['feat:alertness']),
      }),
      'class:fighter',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const alertness = result.generalFeats.find((f) => f.id === 'feat:alertness');

    expect(alertness).toBeUndefined();
  });

  it('excludes epic feats from eligible list', () => {
    const result = getEligibleFeats(
      createBuildState({
        characterLevel: 16,
        classLevels: { 'class:fighter': 16 },
        bab: 16,
      }),
      'class:fighter',
      16,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    const hasEpic = result.generalFeats.some(
      (f) => f.prerequisites.preReqEpic === true,
    );

    expect(hasEpic).toBe(false);
  });

  it('includes class bonus feats for fighter in classBonusFeats', () => {
    const result = getEligibleFeats(
      createBuildState({
        abilityScores: { str: 13, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        characterLevel: 1,
        classLevels: { 'class:fighter': 1 },
      }),
      'class:fighter',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    // Fighter has list=1 class bonus feats. ataquepoderoso requires only str 13.
    const powerAttack = result.classBonusFeats.find(
      (f) => f.id === 'feat:ataquepoderoso',
    );

    expect(powerAttack).toBeDefined();
  });

  it('includes fighter weapon specialization class feats even when source OnMenu is false', () => {
    const result = getEligibleFeats(
      createBuildState({
        abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        bab: 4,
        characterLevel: 4,
        classLevels: { 'class:fighter': 4 },
        selectedFeatIds: new Set(['feat:weapfoclsw']),
        activeClassIdAtLevel: 'class:fighter',
      }),
      'class:fighter',
      4,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      result.classBonusFeats.some((f) => f.id === 'feat:weapspelsw'),
    ).toBe(true);
  });

  it('excludes Arma de aliento from manual selectable pools', () => {
    const result = getEligibleFeats(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:fighter': 1 },
      }),
      'class:fighter',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      result.generalFeats.some((f) => f.id === 'feat:feat-dragon-dis-breath'),
    ).toBe(false);
    expect(
      result.classBonusFeats.some((f) => f.id === 'feat:feat-dragon-dis-breath'),
    ).toBe(false);
  });

  it('excludes auto-granted fighter proficiencies from level-1 selectable pools', () => {
    const result = getEligibleFeats(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:fighter': 1 },
      }),
      'class:fighter',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      result.generalFeats.some((f) => f.id === 'feat:competenciaarmaduraligera'),
    ).toBe(false);
    expect(
      result.generalFeats.some((f) => f.id === 'feat:competenciaarmadurapesada'),
    ).toBe(false);
    expect(
      result.generalFeats.some((f) => f.id === 'feat:competenciaconescudopaves'),
    ).toBe(false);
  });

  it('excludes auto-granted warlock proficiencies from level-1 selectable pools', () => {
    const result = getEligibleFeats(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:warlock': 1 },
      }),
      'class:warlock',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      result.generalFeats.some((f) => f.id === 'feat:competenciaarmaduraligera'),
    ).toBe(false);
  });

  it('keeps Maestro de múltiples formas class-granted medium armor isolated from light and heavy armor prerequisites', () => {
    const result = getEligibleFeats(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:maestro-formas': 1 },
        activeClassIdAtLevel: 'class:maestro-formas',
      }),
      'class:maestro-formas',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      result.generalFeats.some((f) => f.id === 'feat:competenciaarmaduraligera'),
    ).toBe(true);
    expect(
      result.generalFeats.some(
        (f) => f.id === 'feat:competenciaarmaduraintermedia',
      ),
    ).toBe(false);
    expect(
      result.generalFeats.some((f) => f.id === 'feat:competenciaarmadurapesada'),
    ).toBe(false);
  });

  it('excludes every class auto-granted feat from selectable pools through level 16', () => {
    const failures: string[] = [];
    const autoGrantedFeatIdsByClassLevel = new Map<
      string,
      { classId: CanonicalId; featIds: string[]; level: number }
    >();

    for (const [classId, entries] of Object.entries(
      compiledFeatCatalog.classFeatLists,
    )) {
      const canonicalClassId = classId as CanonicalId;
      for (const entry of entries) {
        if (
          entry.list !== 3 ||
          entry.grantedOnLevel == null ||
          entry.grantedOnLevel > 16
        ) {
          continue;
        }

        const key = `${classId}@${entry.grantedOnLevel}`;
        const classLevelEntry =
          autoGrantedFeatIdsByClassLevel.get(key) ??
          {
            classId: canonicalClassId,
            featIds: [],
            level: entry.grantedOnLevel,
          };
        classLevelEntry.featIds.push(entry.featId);
        autoGrantedFeatIdsByClassLevel.set(key, classLevelEntry);
      }
    }

    for (const { classId, featIds, level } of autoGrantedFeatIdsByClassLevel.values()) {
      const result = getEligibleFeats(
        createBuildState({
          characterLevel: level,
          classLevels: { [classId]: level },
          activeClassIdAtLevel: classId,
        }),
        classId,
        level,
        compiledFeatCatalog,
        compiledClassCatalog,
      );
      const selectableFeatIds = new Set([
        ...result.classBonusFeats.map((f) => f.id),
        ...result.generalFeats.map((f) => f.id),
      ]);

      for (const featId of featIds) {
        if (selectableFeatIds.has(featId)) {
          failures.push(`${classId}@${level}: ${featId}`);
        }
      }
    }

    expect(failures).toEqual([]);
  });

  it('includes Soltura Aptitud Sortilega in Brujo selectable pools', () => {
    const result = getEligibleFeats(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:warlock': 1 },
      }),
      'class:warlock',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      result.generalFeats.some(
        (f) => f.id === 'feat:solturaaptitud-sortilega',
      ),
    ).toBe(true);
  });

  it('does not surface Brujo invocations in general selectable pools', () => {
    const result = getEligibleFeats(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:warlock': 1 },
      }),
      'class:warlock',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      result.generalFeats.some((f) => f.id === 'feat:inv-lanzasobrenatural'),
    ).toBe(false);
  });

  it('unlocks Fabricar varita for Brujo once the level gate is met', () => {
    const resultL1 = getEligibleFeats(
      createBuildState({
        characterLevel: 1,
        classLevels: { 'class:warlock': 1 },
      }),
      'class:warlock',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      resultL1.generalFeats.some((f) => f.id === 'feat:feat-craft-wand'),
    ).toBe(false);

    const resultL6 = getEligibleFeats(
      createBuildState({
        characterLevel: 6,
        classLevels: { 'class:warlock': 6 },
      }),
      'class:warlock',
      6,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      resultL6.generalFeats.some((f) => f.id === 'feat:feat-craft-wand'),
    ).toBe(true);
  });

  it('includes basic spell focus variants in Sorcerer level-3 general feats', () => {
    const result = getEligibleFeats(
      createBuildState({
        abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 11 },
        characterLevel: 3,
        classLevels: { 'class:sorcerer': 3 },
        activeClassIdAtLevel: 'class:sorcerer',
      }),
      'class:sorcerer',
      3,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      result.generalFeats.some((f) => f.id === 'feat:spellfocusabj'),
    ).toBe(true);
  });

  it.each([
    ['class:cleric', 'wis'],
    ['class:druid', 'wis'],
    ['class:almapredilecta', 'cha'],
  ] as const)(
    'includes basic spell focus variants for full divine caster %s at level 1',
    (classId, castingAbility) => {
      const result = getEligibleFeats(
        createBuildState({
          abilityScores: {
            str: 10,
            dex: 10,
            con: 10,
            int: 10,
            wis: castingAbility === 'wis' ? 11 : 10,
            cha: castingAbility === 'cha' ? 11 : 10,
          },
          characterLevel: 1,
          classLevels: { [classId]: 1 },
          activeClassIdAtLevel: classId,
        }),
        classId,
        1,
        compiledFeatCatalog,
        compiledClassCatalog,
      );

      expect(
        result.generalFeats.some((f) => f.id === 'feat:spellfocusabj'),
      ).toBe(true);
    },
  );

  it.each([
    'class:paladin',
    'class:ranger',
    'class:paladin-antiguos',
    'class:paladin-oscuro',
    'class:paladin-vengador',
  ] as const)(
    'includes basic spell focus variants for partial divine caster %s once it can cast',
    (classId) => {
      const result = getEligibleFeats(
        createBuildState({
          abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 11, cha: 10 },
          characterLevel: 6,
          classLevels: { [classId]: 6 },
          activeClassIdAtLevel: classId,
        }),
        classId,
        6,
        compiledFeatCatalog,
        compiledClassCatalog,
      );

      expect(
        result.generalFeats.some((f) => f.id === 'feat:spellfocusabj'),
      ).toBe(true);
    },
  );

  it('includes basic spell focus variants from a divine prestige table when prior casting qualifies', () => {
    const result = getEligibleFeats(
      createBuildState({
        abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 15, cha: 10 },
        characterLevel: 6,
        classLevels: { 'class:cleric': 5, 'class:teurgo': 1 },
        activeClassIdAtLevel: 'class:teurgo',
      }),
      'class:teurgo',
      1,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      result.generalFeats.some((f) => f.id === 'feat:spellfocusabj'),
    ).toBe(true);
  });

  it('keeps basic spell focus variants unavailable before partial divine spellcasting begins', () => {
    const result = getEligibleFeats(
      createBuildState({
        abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 11, cha: 10 },
        characterLevel: 3,
        classLevels: { 'class:paladin': 3 },
        activeClassIdAtLevel: 'class:paladin',
      }),
      'class:paladin',
      3,
      compiledFeatCatalog,
      compiledClassCatalog,
    );

    expect(
      result.generalFeats.some((f) => f.id === 'feat:spellfocusabj'),
    ).toBe(false);
  });
});
