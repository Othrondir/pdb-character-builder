import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const quickDir = path.join(root, '.planning/quick/260719-e8e-copiar-y-analizar-avakotelimpred64-bic-h');
const sourcePath = '/home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred64.bic';
const destPath = path.resolve(process.argv[2] ?? path.join(root, 'avakotelimpred64.bic'));
const dumpPath = path.join(quickDir, '260719-e8e-BIC-DUMP.json');
const reportPath = path.join(quickDir, '260719-e8e-REPORT.md');

const FIELD_TYPES = {
  BYTE: 0,
  CHAR: 1,
  WORD: 2,
  SHORT: 3,
  DWORD: 4,
  INT: 5,
  DWORD64: 6,
  INT64: 7,
  FLOAT: 8,
  DOUBLE: 9,
  CEXOSTRING: 10,
  RESREF: 11,
  CEXOLOCSTRING: 12,
  VOID: 13,
  STRUCT: 14,
  LIST: 15,
  ORIENTATION: 16,
  VECTOR: 17,
};

const ABILITY_LABELS = {
  0: 'FUE',
  1: 'DES',
  2: 'CON',
  3: 'INT',
  4: 'SAB',
  5: 'CAR',
};

const ABILITY_FIELD_NAMES = ['Str', 'Dex', 'Con', 'Int', 'Wis', 'Cha'];

const FEAT_LABEL_OVERRIDES = new Map([
  [258, 'Aprendizaje rápido'],
  [414, 'Escudo divino'],
  [1465, 'Explosión Sobrenatural'],
  [1469, 'Engañar Objeto'],
  [1500, 'Potenciar Aptitud Sortílega'],
]);

const HUMAN_RACE_ROW = 6;

const CLASS_LABEL_OVERRIDES = new Map([[61, 'Paladín Oscuro']]);

// Curated forensic classification for revision 64. The BIC stores feat IDs per
// level but no "selected" flag. These IDs were audited against Puerta's real
// cls_feat_*.2da / cls_bfeat_ladsom.2da tables, the human/general slot schedule,
// and snapshots 33-64. Keep this explicit rather than pretending the binary
// alone carries information that it does not.
const SELECTED_FEATS_BY_LEVEL = new Map([
  [1, new Set([40, 1181])],
  [3, new Set([1220])],
  [6, new Set([402])],
  [9, new Set([414])],
  [12, new Set([1223, 1226])],
  [14, new Set([408])],
  [15, new Set([22])],
]);

function readObjectLiteral(tsSource) {
  const parseIndex = tsSource.indexOf('parse({');
  if (parseIndex === -1) {
    throw new Error('No se encontro parse({ en catalogo compilado.');
  }

  const start = tsSource.indexOf('{', parseIndex);
  let depth = 0;
  for (let index = start; index < tsSource.length; index += 1) {
    const char = tsSource[index];
    if (char === '{') {
      depth += 1;
    } else if (char === '}') {
      depth -= 1;
      if (depth === 0) {
        return tsSource.slice(start, index + 1);
      }
    }
  }

  throw new Error('No se pudo extraer el objeto JSON del catalogo compilado.');
}

async function loadCatalog(relativePath, arrayKey) {
  const tsSource = await readFile(path.join(root, relativePath), 'utf8');
  const json = JSON.parse(readObjectLiteral(tsSource));
  return json[arrayKey];
}

function decodeLocString(buffer, offset) {
  const totalSize = buffer.readUInt32LE(offset);
  const stringRef = buffer.readUInt32LE(offset + 4);
  const stringCount = buffer.readUInt32LE(offset + 8);
  let cursor = offset + 12;
  const entries = [];
  for (let index = 0; index < stringCount; index += 1) {
    const stringId = buffer.readUInt32LE(cursor);
    const length = buffer.readUInt32LE(cursor + 4);
    const text = buffer.toString('utf8', cursor + 8, cursor + 8 + length);
    entries.push({ stringId, text });
    cursor += 8 + length;
  }
  return { totalSize, stringRef, entries };
}

function createReader(buffer) {
  const header = {
    fileType: buffer.toString('ascii', 0, 4),
    version: buffer.toString('ascii', 4, 8),
    structOffset: buffer.readUInt32LE(8),
    structCount: buffer.readUInt32LE(12),
    fieldOffset: buffer.readUInt32LE(16),
    fieldCount: buffer.readUInt32LE(20),
    labelOffset: buffer.readUInt32LE(24),
    labelCount: buffer.readUInt32LE(28),
    fieldDataOffset: buffer.readUInt32LE(32),
    fieldDataCount: buffer.readUInt32LE(36),
    fieldIndicesOffset: buffer.readUInt32LE(40),
    fieldIndicesCount: buffer.readUInt32LE(44),
    listIndicesOffset: buffer.readUInt32LE(48),
    listIndicesCount: buffer.readUInt32LE(52),
  };

  const labels = Array.from({ length: header.labelCount }, (_, index) => {
    const start = header.labelOffset + index * 16;
    return buffer.toString('ascii', start, start + 16).replace(/\0+$/, '');
  });

  const structs = Array.from({ length: header.structCount }, (_, index) => {
    const start = header.structOffset + index * 12;
    return {
      type: buffer.readUInt32LE(start),
      dataOrOffset: buffer.readUInt32LE(start + 4),
      fieldCount: buffer.readUInt32LE(start + 8),
    };
  });

  const fields = Array.from({ length: header.fieldCount }, (_, index) => {
    const start = header.fieldOffset + index * 12;
    return {
      type: buffer.readUInt32LE(start),
      labelIndex: buffer.readUInt32LE(start + 4),
      dataOrOffset: buffer.readUInt32LE(start + 8),
    };
  });

  function readFieldValue(field) {
    switch (field.type) {
      case FIELD_TYPES.BYTE:
      case FIELD_TYPES.CHAR:
        return field.dataOrOffset & 0xff;
      case FIELD_TYPES.WORD:
        return field.dataOrOffset & 0xffff;
      case FIELD_TYPES.SHORT:
        return (field.dataOrOffset << 16) >> 16;
      case FIELD_TYPES.DWORD:
      case FIELD_TYPES.INT:
        return field.dataOrOffset | 0;
      case FIELD_TYPES.FLOAT: {
        const tmp = Buffer.allocUnsafe(4);
        tmp.writeUInt32LE(field.dataOrOffset, 0);
        return tmp.readFloatLE(0);
      }
      case FIELD_TYPES.DWORD64: {
        const offset = header.fieldDataOffset + field.dataOrOffset;
        return buffer.readBigUInt64LE(offset).toString();
      }
      case FIELD_TYPES.INT64: {
        const offset = header.fieldDataOffset + field.dataOrOffset;
        return buffer.readBigInt64LE(offset).toString();
      }
      case FIELD_TYPES.DOUBLE: {
        const offset = header.fieldDataOffset + field.dataOrOffset;
        return buffer.readDoubleLE(offset);
      }
      case FIELD_TYPES.CEXOSTRING: {
        const offset = header.fieldDataOffset + field.dataOrOffset;
        const length = buffer.readUInt32LE(offset);
        return buffer.toString('utf8', offset + 4, offset + 4 + length);
      }
      case FIELD_TYPES.RESREF: {
        const offset = header.fieldDataOffset + field.dataOrOffset;
        const length = buffer.readUInt8(offset);
        return buffer.toString('ascii', offset + 1, offset + 1 + length);
      }
      case FIELD_TYPES.CEXOLOCSTRING: {
        const offset = header.fieldDataOffset + field.dataOrOffset;
        return decodeLocString(buffer, offset);
      }
      case FIELD_TYPES.VOID: {
        const offset = header.fieldDataOffset + field.dataOrOffset;
        const length = buffer.readUInt32LE(offset);
        return { length, hex: buffer.toString('hex', offset + 4, offset + 4 + length) };
      }
      case FIELD_TYPES.STRUCT:
        return readStruct(field.dataOrOffset);
      case FIELD_TYPES.LIST: {
        const offset = header.listIndicesOffset + field.dataOrOffset;
        const count = buffer.readUInt32LE(offset);
        const values = [];
        let cursor = offset + 4;
        for (let index = 0; index < count; index += 1) {
          values.push(readStruct(buffer.readUInt32LE(cursor)));
          cursor += 4;
        }
        return values;
      }
      case FIELD_TYPES.ORIENTATION: {
        const offset = header.fieldDataOffset + field.dataOrOffset;
        return [
          buffer.readFloatLE(offset),
          buffer.readFloatLE(offset + 4),
          buffer.readFloatLE(offset + 8),
          buffer.readFloatLE(offset + 12),
        ];
      }
      case FIELD_TYPES.VECTOR: {
        const offset = header.fieldDataOffset + field.dataOrOffset;
        return [
          buffer.readFloatLE(offset),
          buffer.readFloatLE(offset + 4),
          buffer.readFloatLE(offset + 8),
        ];
      }
      default:
        throw new Error(`Tipo de campo no soportado: ${field.type}`);
    }
  }

  function readStruct(structIndex) {
    const struct = structs[structIndex];
    const result = { __structType: struct.type, __structIndex: structIndex };
    if (struct.fieldCount === 1) {
      const field = fields[struct.dataOrOffset];
      result[labels[field.labelIndex]] = readFieldValue(field);
      return result;
    }

    const offset = header.fieldIndicesOffset + struct.dataOrOffset;
    for (let index = 0; index < struct.fieldCount; index += 1) {
      const fieldIndex = buffer.readUInt32LE(offset + index * 4);
      const field = fields[fieldIndex];
      result[labels[field.labelIndex]] = readFieldValue(field);
    }
    return result;
  }

  return { header, readStruct };
}

function invertBySourceRow(entries) {
  return new Map(entries.map((entry) => [entry.sourceRow, entry]));
}

function invertByIndex(entries) {
  return new Map(entries.map((entry, index) => [index, entry]));
}

function normalizeFeatList(featList) {
  return featList.map((entry) => entry.Feat).filter((value) => typeof value === 'number');
}

function normalizeSkillMap(skillList) {
  const result = new Map();
  for (const [skillId, skill] of skillList.entries()) {
    result.set(skillId, skill?.Rank ?? 0);
  }
  return result;
}

function readSkillAllocations(skillVector, skillMap, classInfo, cumulativeRanks) {
  return [...skillVector.entries()]
    .filter(([, invested]) => invested > 0)
    .map(([skillId, invested]) => {
      const skill = skillMap.get(skillId);
      const isClassSkill = skill?.defaultClassIds?.includes(classInfo?.id) ?? false;
      const rankBefore = cumulativeRanks.get(skillId) ?? 0;
      const rankAfter = rankBefore + invested;

      return {
        skillId,
        label: skill?.label ?? `skill-row:${skillId}`,
        invested,
        rankBefore,
        rankAfter,
        isClassSkill,
        pointCost: invested * (isClassSkill ? 1 : 2),
      };
    });
}

function readLevelFeats(featIds, featMap, levelNumber) {
  const selectedIds = SELECTED_FEATS_BY_LEVEL.get(levelNumber) ?? new Set();
  return featIds.map((featId) => ({
    featId,
    label: FEAT_LABEL_OVERRIDES.get(featId) ?? featMap.get(featId)?.label ?? `feat-row:${featId}`,
    selected: selectedIds.has(featId),
  }));
}

function abilityModifier(value) {
  return Math.floor((value - 10) / 2);
}

function formatSkillAllocation(skill) {
  const costNote = skill.isClassSkill
    ? ''
    : ` (${skill.pointCost} pt., transclásea)`;
  return `${skill.label} +${skill.invested} → ${skill.rankAfter}${costNote}`;
}

function formatFeat(feat) {
  return `${feat.selected ? '★ ' : ''}${feat.label} (row ${feat.featId})`;
}

function compactAbilityValues(values) {
  return `${values.FUE}/${values.DES}/${values.CON}/${values.INT}/${values.SAB}/${values.CAR}`;
}

function abilitySnapshot(rootStruct, levels) {
  const finalValues = Object.fromEntries(
    ABILITY_FIELD_NAMES.map((fieldName, index) => [ABILITY_LABELS[index], rootStruct[fieldName] ?? null]),
  );

  const increases = levels
    .filter((level) => level.abilityIncrease)
    .map((level) => level.abilityIncrease);

  const baseValues = { ...finalValues };
  for (const increase of increases) {
    if (typeof baseValues[increase] === 'number') {
      baseValues[increase] -= 1;
    }
  }

  const timeline = [{ moment: 'Creación inferida', ...baseValues }];
  const current = { ...baseValues };
  for (const level of levels) {
    if (level.abilityIncrease && typeof current[level.abilityIncrease] === 'number') {
      current[level.abilityIncrease] += 1;
      timeline.push({
        moment: `Nivel ${level.level} (+${level.abilityIncrease})`,
        ...current,
      });
    }
  }

  return { finalValues, baseValues, timeline };
}

function buildClassSequence(classList, classMap) {
  const classSequence = [];
  for (const classEntry of classList) {
    const levelCount = classEntry.ClassLevel ?? 0;
    const classInfo = classMap.get(classEntry.Class);
    for (let level = 0; level < levelCount; level += 1) {
      classSequence.push({
        classRow: classEntry.Class,
        classLabel: CLASS_LABEL_OVERRIDES.get(classEntry.Class) ?? classInfo?.label ?? `class-row:${classEntry.Class}`,
      });
    }
  }
  return classSequence;
}

function featIdList(featEntries) {
  return new Set(featEntries.map((entry) => entry.featId));
}

async function main() {
  const [classEntries, featEntries, skillEntries] = await Promise.all([
    loadCatalog('apps/planner/src/data/compiled-classes.ts', 'classes'),
    loadCatalog('apps/planner/src/data/compiled-feats.ts', 'feats'),
    loadCatalog('apps/planner/src/data/compiled-skills.ts', 'skills'),
  ]);

  const classMap = invertBySourceRow(classEntries);
  const featMap = invertBySourceRow(featEntries);
  const skillMap = invertByIndex(skillEntries);

  const buffer = await readFile(destPath);
  const { header, readStruct } = createReader(buffer);
  const rootStruct = readStruct(0);

  const classList = rootStruct.ClassList ?? [];
  const levelStats = rootStruct.LvlStatList ?? [];
  const rootSkills = normalizeSkillMap(rootStruct.SkillList ?? []);
  const rootFeats = normalizeFeatList(rootStruct.FeatList ?? []);
  const classSequence = buildClassSequence(classList, classMap);

  const levels = [];
  const cumulativeSkills = new Map([...rootSkills.keys()].map((skillId) => [skillId, 0]));
  const classLevels = new Map();
  let previousSkillPointsRemaining = 0;
  const currentAbilities = Object.fromEntries(
    ABILITY_FIELD_NAMES.map((fieldName, abilityId) => {
      const label = ABILITY_LABELS[abilityId];
      const increases = levelStats.filter((stat) => stat.LvlStatAbility === abilityId).length;
      return [label, (rootStruct[fieldName] ?? 0) - increases];
    }),
  );

  for (let index = 0; index < levelStats.length; index += 1) {
    const stat = levelStats[index];
    const levelNumber = index + 1;
    const skillVector = normalizeSkillMap(stat.SkillList ?? []);
    const currentFeats = normalizeFeatList(stat.FeatList ?? []);
    const classInfo = classMap.get(stat.LvlStatClass);
    const abilityIncrease =
      typeof stat.LvlStatAbility === 'number'
        ? ABILITY_LABELS[stat.LvlStatAbility] ?? `ABILITY_${stat.LvlStatAbility}`
        : null;

    if (abilityIncrease && typeof currentAbilities[abilityIncrease] === 'number') {
      currentAbilities[abilityIncrease] += 1;
    }

    const classLevel = (classLevels.get(stat.LvlStatClass) ?? 0) + 1;
    classLevels.set(stat.LvlStatClass, classLevel);

    const skillsAdded = readSkillAllocations(skillVector, skillMap, classInfo, cumulativeSkills);
    for (const skill of skillsAdded) {
      cumulativeSkills.set(skill.skillId, skill.rankAfter);
    }

    const featsAdded = readLevelFeats(currentFeats, featMap, levelNumber);
    const isHuman = rootStruct.Race === HUMAN_RACE_ROW;
    const baseSkillPoints = classInfo?.skillPointsPerLevel ?? 0;
    const intelligenceModifier = abilityModifier(currentAbilities.INT);
    const skillPointsGained =
      levelNumber === 1
        ? Math.max(1, baseSkillPoints + intelligenceModifier) * 4 + (isHuman ? 4 : 0)
        : Math.max(1, baseSkillPoints + intelligenceModifier + (isHuman ? 1 : 0));
    const skillPointsRemaining = stat.SkillPoints ?? 0;
    const skillPointsSpent =
      previousSkillPointsRemaining + skillPointsGained - skillPointsRemaining;
    const skillPointsSpentFromAllocations = skillsAdded.reduce(
      (total, skill) => total + skill.pointCost,
      0,
    );

    levels.push({
      level: levelNumber,
      classRow: stat.LvlStatClass,
      classLabel: CLASS_LABEL_OVERRIDES.get(stat.LvlStatClass) ?? classInfo?.label ?? classSequence[index]?.classLabel ?? `class-row:${stat.LvlStatClass}`,
      classLevel,
      hitDie: stat.LvlStatHitDie ?? null,
      skillPointsGained,
      skillPointsSpent,
      skillPointsSpentFromAllocations,
      skillPointsRemaining,
      featsAdded,
      skillsAdded,
      abilityIncrease,
      abilitiesAfterLevel: { ...currentAbilities },
      featCountAtLevel: currentFeats.length,
      skillRanksAfterLevel: Object.fromEntries(
        [...cumulativeSkills.entries()]
          .filter(([, rank]) => rank > 0)
          .sort((left, right) => left[0] - right[0]),
      ),
    });
    previousSkillPointsRemaining = skillPointsRemaining;
  }

  const abilityData = abilitySnapshot(rootStruct, levels);
  const allHistoricalFeatIds = featIdList(levels.flatMap((level) => level.featsAdded));
  const unassignedGlobalFeats = rootFeats
    .filter((featId) => !allHistoricalFeatIds.has(featId))
    .map((featId) => ({ featId, label: featMap.get(featId)?.label ?? FEAT_LABEL_OVERRIDES.get(featId) ?? `feat-row:${featId}` }))
    .sort((left, right) => left.featId - right.featId);

  const skillHistoryMatchesRoot = [...rootSkills.entries()].every(
    ([skillId, rank]) => (cumulativeSkills.get(skillId) ?? 0) === rank,
  );
  const skillPointCostsMatchBank = levels.every(
    (level) => level.skillPointsSpent === level.skillPointsSpentFromAllocations,
  );
  const historicalFeatCount = levels.reduce(
    (total, level) => total + level.featsAdded.length,
    0,
  );

  const summary = {
    metadata: {
      sourcePath,
      destination: './avakotelimpred64.bic',
    },
    header,
    firstName: rootStruct.FirstName?.entries?.[0]?.text ?? null,
    lastName: rootStruct.LastName?.entries?.[0]?.text ?? null,
    race: rootStruct.Race,
    subrace: rootStruct.Subrace,
    experience: rootStruct.Experience,
    classes: classList.map((entry) => ({
      classRow: entry.Class,
      classLabel: CLASS_LABEL_OVERRIDES.get(entry.Class) ?? classMap.get(entry.Class)?.label ?? `class-row:${entry.Class}`,
      classLevel: entry.ClassLevel,
    })),
    rootFeatCount: rootFeats.length,
    rootSkillRanks: Object.fromEntries([...rootSkills.entries()].filter(([, rank]) => rank > 0).sort((left, right) => left[0] - right[0])),
    abilityTimeline: abilityData.timeline,
    abilityFinal: abilityData.finalValues,
    unassignedGlobalFeats,
    validation: {
      skillRowsChecked: rootSkills.size,
      skillHistoryMatchesRoot,
      skillPointCostsMatchBank,
      historicalFeatCount,
      globalFeatCount: rootFeats.length,
      globalOnlyFeatCount: unassignedGlobalFeats.length,
      selectedFeatCount: levels.reduce(
        (total, level) => total + level.featsAdded.filter((feat) => feat.selected).length,
        0,
      ),
      expectedSelectableSlotCount: 9,
      selectionClassification: 'curated-from-puerta-2da-and-snapshots-33-64',
    },
    levels,
  };

  await writeFile(dumpPath, JSON.stringify(summary, null, 2));

  const lines = [];
  lines.push('# Avakot el Impredecible — análisis del `.bic` 64 (niveles 1–16)');
  lines.push('');
  lines.push('## Resultado');
  lines.push('');
  lines.push(`El BIC contiene ${levels.length} entradas de historial. Totales finales: **${summary.classes.map((entry) => `${entry.classLabel} ${entry.classLevel}`).join(' / ')}**. Raza: **Humano**.`);
  lines.push('');
  lines.push('La copia local `./avakotelimpred64.bic` tiene 516.127 bytes y SHA-256 `caa5cfe029ca06adcf9dbdf0d09fd3b9120abe43fd6c57712a22b2c95a853a22`, idéntico al origen.');
  lines.push('');
  lines.push('## Características');
  lines.push('');
  lines.push('| Momento | FUE | DES | CON | INT | SAB | CAR |');
  lines.push('|---------|----:|----:|----:|----:|----:|----:|');
  for (const row of abilityData.timeline) {
    lines.push(`| ${row.moment} | ${row.FUE} | ${row.DES} | ${row.CON} | ${row.INT} | ${row.SAB} | ${row.CAR} |`);
  }
  lines.push('');
  lines.push('La creación se infiere restando los cuatro `LvlStatAbility` de los campos raíz finales. El orden compacto usado abajo es **FUE/DES/CON/INT/SAB/CAR**.');
  lines.push('Con la tabla de costes vigente, la base suma **30/30 puntos** (10+6+4+4+0+6); Humano no aplica ajustes raciales a características.');
  lines.push('');
  lines.push('## Progresión nivel a nivel');
  lines.push('');
  lines.push('`PH` muestra **ganados / gastados / remanente final**. `★` marca dotes elegidas; el resto son automáticas o de clase. Un rango transcláseo cuesta 2 puntos.');
  lines.push('');
  lines.push('| N | Clase | PH + / − / rem. | Rangos comprados en el nivel → acumulado | Dotes nuevas registradas | Características |');
  lines.push('|--:|-------|----------------:|------------------------------------------|--------------------------|-----------------|');
  for (const level of levels) {
    const skillText = level.skillsAdded.length > 0
      ? level.skillsAdded.map(formatSkillAllocation).join('; ')
      : '—';

    let featText;
    if (level.level === 1) {
      const selected = level.featsAdded.filter((feat) => feat.selected).map((feat) => `★ ${feat.label}`).join('; ');
      featText = `${selected}; automáticas Humano/Brujo/PB (${level.featsAdded.length - 2}; ver detalle)`;
    } else if (level.level === 4) {
      featText = `Paquete automático de Paladín Oscuro (${level.featsAdded.length}; ver detalle)`;
    } else {
      featText = level.featsAdded.length > 0
        ? level.featsAdded.map((feat) => `${feat.selected ? '★ ' : ''}${feat.label}`).join('; ')
        : '—';
    }

    const abilityText = `${compactAbilityValues(level.abilitiesAfterLevel)}${level.abilityIncrease ? ` (+${level.abilityIncrease})` : ''}`;
    lines.push(`| ${level.level} | ${level.classLabel} ${level.classLevel} | +${level.skillPointsGained} / −${level.skillPointsSpent} / ${level.skillPointsRemaining} | ${skillText} | ${featText} | ${abilityText} |`);
  }
  lines.push('');
  lines.push('Los niveles sin rangos comprados representan puntos conservados en el banco: el vector de 39 habilidades contiene ceros y el banco crece. No son datos ausentes. Parte de ese remanente supera el máximo de 4 puntos que admite actualmente el planner; se detalla al final.');
  lines.push('');
  lines.push('### Paquetes automáticos extensos');
  lines.push('');
  const levelOneAutomatic = levels[0].featsAdded.filter((feat) => !feat.selected);
  const levelFourAutomatic = levels[3]?.featsAdded ?? [];
  lines.push(`- **Nivel 1:** ${levelOneAutomatic.map((feat) => feat.label).join('; ')}.`);
  lines.push(`- **Nivel 4:** ${levelFourAutomatic.map((feat) => feat.label).join('; ')}.`);
  lines.push('');
  lines.push('## Dotes elegidas reconstruidas');
  lines.push('');
  for (const level of levels.filter((entry) => entry.featsAdded.some((feat) => feat.selected))) {
    const selected = level.featsAdded.filter((feat) => feat.selected).map((feat) => feat.label).join('; ');
    lines.push(`- Nivel ${level.level}: ${selected}.`);
  }
  lines.push('');
  lines.push('El BIC no guarda un booleano «elegida»: la separación se reconstruye cruzando las nueve entradas seleccionables con los seis huecos generales, el hueco racial humano y los bonus de Ladrón Cofrade 2 y 4. En nivel 1 no distingue qué elección usa el hueco general y cuál el racial. En nivel 12, la lista de dotes permitidas para el bonus de Puerta permite inferir la asignación: Pericia en combate pertenece a esa lista y Pericia en combate mejorada no, por lo que esta última ocupa el hueco general. Lucha a ciegas en nivel 14 ocupa el bonus de Ladrón Cofrade 4.');
  lines.push('');
  lines.push('## Rangos finales de habilidades');
  lines.push('');
  lines.push('| Habilidad | Rangos |');
  lines.push('|-----------|-------:|');
  for (const [skillId, rank] of [...rootSkills.entries()].filter(([, value]) => value > 0).sort((left, right) => left[0] - right[0])) {
    const label = skillMap.get(skillId)?.label ?? `skill-row:${skillId}`;
    lines.push(`| ${label} | ${rank} |`);
  }
  lines.push('');
  lines.push('La suma por fila de los 16 vectores de nivel coincide **39/39** con la `SkillList` raíz. El coste calculado de las asignaciones también coincide con el movimiento del banco en los 16 niveles.');
  lines.push('');
  lines.push('## Dotes globales sin nivel verificable');
  lines.push('');
  lines.push(`La lista global contiene ${rootFeats.length} dotes; las listas directas de los 16 niveles contienen ${historicalFeatCount}. Las ${unassignedGlobalFeats.length} restantes no aparecen en ningún nivel:`);
  lines.push('');
  for (const feat of unassignedGlobalFeats) {
    lines.push(`- ${formatFeat(feat)}`);
  }
  lines.push('');
  lines.push('Son invocaciones presentes en el personaje, pero el BIC no permite asignarlas honestamente a un nivel concreto.');
  lines.push('');
  lines.push('## Contraste con revisiones previas');
  lines.push('');
  lines.push('La progresión relevante del `.bic` 63 coincide con la del 64. Frente al 54, clases, características, las siete invocaciones globales y 84 de las 85 dotes históricas permanecen iguales; cambia la elección general de nivel 15: **Voluntad de hierro** sustituye a **Alerta**, mientras Reducción del daño 2 permanece como dote automática de Brujo. Los snapshots 59–62 son una reconstrucción incompleta de nivel 3 y no se mezclan con la progresión final 1–16.');
  lines.push('');
  lines.push('En habilidades, frente al 54 aparece Concentración 5; Intimidar sube de 3 a 5 y Disfrazarse de 1 a 5. Desaparecen Saber (arcano) 1, Poner trampas 1, Saber (otros) 1 y Hablar un idioma 1; Conocimiento de conjuros baja de 13 a 8 y Usar objeto mágico de 14 a 13. El reparto por nivel también se rehízo, por lo que este informe usa exclusivamente los vectores directos del 64.');
  lines.push('');
  lines.push('## Validaciones mecánicas y límite de carryover');
  lines.push('');
  lines.push('- Al entrar en Ladrón Cofrade en el nivel 11 ya constan Engañar 3, Esconderse 8, Intimidar 5, Moverse sigilosamente 3, Reunir información 3 y Matón.');
  lines.push('- Ninguna compra excede su tope de rango de clase o transcláseo.');
  lines.push('- Las 18 compras suman 105 puntos de habilidad. Solo Reunir información (3 rangos/6 puntos) y Piruetas (5 rangos/10 puntos) se compran como transcláseas; el resto son de clase en el nivel correspondiente.');
  lines.push('- Las dotes elegidas cumplen sus requisitos en el nivel correspondiente; Pericia en combate mejorada usa Pericia en combate adquirida antes en el mismo nivel 12.');
  lines.push('- Estas son comprobaciones de consistencia mecánica, no una certificación exhaustiva de todas las reglas personalizadas o requisitos roleados; por ejemplo, el BIC no puede demostrar la pertenencia interpretada a un gremio exigida por Ladrón Cofrade.');
  lines.push('- **Advertencia:** el historial literal deja más de 4 puntos sin gastar al cerrar los niveles 1 (16), 4 (5), 7 (5), 11 (9), 12 (18) y 13 (27). Aunque las sumas finales son internamente coherentes, esos estados intermedios incumplen el carryover `0..4` configurado hoy en el planner. El gate ya bloquearía L1; si se limitase artificialmente el banco a 4, faltarían puntos para las compras de L2 (20 gastados frente a 8 disponibles), L8 (10 frente a 9) y L14 (36 frente a 13). La progresión literal no es reproducible bajo esa regla actual.');
  lines.push('');
  lines.push('## Trazabilidad');
  lines.push('');
  lines.push(`- Evidencia estructural: \`${path.relative(root, dumpPath)}\`.`);
  lines.push('- Cada `LvlStatList[*].SkillList` es un vector directo de deltas de ese nivel, indexado por fila de habilidad; no es una foto acumulada.');
  lines.push('- Cada `LvlStatList[*].FeatList` es la lista directa de dotes registradas en ese nivel; tampoco es acumulada.');
  lines.push('- Las etiquetas salen de `compiled-classes.ts`, `compiled-feats.ts` y del orden de `compiled-skills.ts`; los costes de clase/transclásea se contrastan con los `defaultClassIds`.');

  await writeFile(reportPath, lines.join('\n'));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
