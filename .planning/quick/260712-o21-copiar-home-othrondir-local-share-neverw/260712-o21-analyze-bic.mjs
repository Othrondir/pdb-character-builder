import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const quickDir = path.join(root, '.planning/quick/260712-o21-copiar-home-othrondir-local-share-neverw');
const sourcePath = '/home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred37.bic';
const destPath = path.join(root, 'avakotelimpred37.bic');
const dumpPath = path.join(quickDir, '260712-o21-BIC-DUMP.json');
const reportPath = path.join(quickDir, '260712-o21-REPORT.md');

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

function readObjectLiteral(tsSource) {
  const parseIndex = tsSource.indexOf('parse({');
  if (parseIndex === -1) {
    throw new Error('No se encontró parse({ en catálogo compilado.');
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
  throw new Error('No se pudo extraer el objeto JSON del catálogo compilado.');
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

function normalizeFeatList(featList) {
  return featList.map((entry) => entry.Feat).filter((value) => typeof value === 'number');
}

function normalizeSkillMap(skillList) {
  const result = new Map();
  for (const skill of skillList) {
    if (typeof skill.__structType === 'number') {
      result.set(skill.__structType, skill.Rank ?? 0);
    }
  }
  return result;
}

function diffSkills(previousMap, currentMap, skillMap) {
  const deltas = [];
  for (const [skillId, currentRank] of currentMap.entries()) {
    const previousRank = previousMap.get(skillId) ?? 0;
    if (currentRank > previousRank) {
      const skill = skillMap.get(skillId);
      deltas.push({
        skillId,
        label: skill?.label ?? `skill-row:${skillId}`,
        previousRank,
        currentRank,
        invested: currentRank - previousRank,
      });
    }
  }
  return deltas.sort((left, right) => left.skillId - right.skillId);
}

function diffFeats(previousFeats, currentFeats, featMap) {
  const remaining = [...previousFeats];
  const added = [];
  for (const featId of currentFeats) {
    const index = remaining.indexOf(featId);
    if (index === -1) {
      const feat = featMap.get(featId);
      added.push({ featId, label: feat?.label ?? `feat-row:${featId}` });
    } else {
      remaining.splice(index, 1);
    }
  }
  return added.sort((left, right) => left.featId - right.featId);
}

async function main() {
  const [classEntries, featEntries, skillEntries] = await Promise.all([
    loadCatalog('apps/planner/src/data/compiled-classes.ts', 'classes'),
    loadCatalog('apps/planner/src/data/compiled-feats.ts', 'feats'),
    loadCatalog('apps/planner/src/data/compiled-skills.ts', 'skills'),
  ]);

  const classMap = invertBySourceRow(classEntries);
  const featMap = invertBySourceRow(featEntries);
  const skillMap = invertBySourceRow(skillEntries);

  const buffer = await readFile(destPath);
  const { header, readStruct } = createReader(buffer);
  const rootStruct = readStruct(0);

  const classList = rootStruct.ClassList ?? [];
  const levelStats = rootStruct.LvlStatList ?? [];
  const rootSkills = normalizeSkillMap(rootStruct.SkillList ?? []);
  const rootFeats = normalizeFeatList(rootStruct.FeatList ?? []);

  const classSequence = [];
  for (const classEntry of classList) {
    const levelCount = classEntry.ClassLevel ?? 0;
    const classInfo = classMap.get(classEntry.Class);
    for (let level = 0; level < levelCount; level += 1) {
      classSequence.push({
        classRow: classEntry.Class,
        classLabel: classInfo?.label ?? `class-row:${classEntry.Class}`,
      });
    }
  }

  const levels = [];
  let previousSkills = new Map();
  let previousFeats = [];
  for (let index = 0; index < levelStats.length; index += 1) {
    const stat = levelStats[index];
    const levelNumber = index + 1;
    const currentSkills = normalizeSkillMap(stat.SkillList ?? []);
    const currentFeats = normalizeFeatList(stat.FeatList ?? []);
    const classInfo = classMap.get(stat.LvlStatClass);
    const abilityIncrease = typeof stat.LvlStatAbility === 'number' ? ABILITY_LABELS[stat.LvlStatAbility] ?? `ABILITY_${stat.LvlStatAbility}` : null;
    const featsAdded = diffFeats(previousFeats, currentFeats, featMap);
    const skillsAdded = diffSkills(previousSkills, currentSkills, skillMap);
    levels.push({
      level: levelNumber,
      classRow: stat.LvlStatClass,
      classLabel: classInfo?.label ?? classSequence[index]?.classLabel ?? `class-row:${stat.LvlStatClass}`,
      hitDie: stat.LvlStatHitDie ?? null,
      skillPoints: stat.SkillPoints ?? null,
      featsAdded,
      skillsAdded,
      abilityIncrease,
      featCountAfterLevel: currentFeats.length,
      skillRanksAfterLevel: Object.fromEntries([...currentSkills.entries()].sort((left, right) => left[0] - right[0])),
    });
    previousSkills = currentSkills;
    previousFeats = currentFeats;
  }

  const summary = {
    header,
    firstName: rootStruct.FirstName?.entries?.[0]?.text ?? null,
    lastName: rootStruct.LastName?.entries?.[0]?.text ?? null,
    race: rootStruct.Race,
    subrace: rootStruct.Subrace,
    experience: rootStruct.Experience,
    classes: classList.map((entry) => ({
      classRow: entry.Class,
      classLabel: classMap.get(entry.Class)?.label ?? `class-row:${entry.Class}`,
      classLevel: entry.ClassLevel,
    })),
    rootFeatCount: rootFeats.length,
    rootSkillRanks: Object.fromEntries([...rootSkills.entries()].sort((left, right) => left[0] - right[0])),
    levels,
  };

  await writeFile(dumpPath, JSON.stringify(summary, null, 2));

  const reportLines = [];
  reportLines.push('# Informe local de `avakotelimpred37.bic`');
  reportLines.push('');
  reportLines.push('## Evidencia base');
  reportLines.push('');
  reportLines.push(`- Archivo analizado: \`./avakotelimpred37.bic\``);
  reportLines.push(`- Formato detectado: \`${header.fileType.trim()} ${header.version}\``);
  reportLines.push(`- Personaje: \`${summary.firstName ?? ''} ${summary.lastName ?? ''}\`.trim()`);
  reportLines.push(`- Clases finales detectadas: ${summary.classes.map((entry) => `nivel ${entry.classLevel} de ${entry.classLabel} (row ${entry.classRow})`).join('; ')}`);
  reportLines.push(`- Dotes totales al final del volcado: ${summary.rootFeatCount}`);
  reportLines.push(`- Habilidades con rango final distinto de 0: ${[...rootSkills.values()].filter((value) => value > 0).length}`);
  reportLines.push('');
  reportLines.push('## Progresión 1-16');
  reportLines.push('');

  for (const level of levels) {
    reportLines.push(`### Nivel ${level.level}`);
    reportLines.push(`- Clase: ${level.classLabel} (row ${level.classRow})`);
    reportLines.push(`- Dado de golpe del registro: ${level.hitDie ?? 'sin dato'}`);
    reportLines.push(`- Puntos de habilidad del registro: ${level.skillPoints ?? 'sin dato'}`);
    reportLines.push(`- Dotes nuevas: ${level.featsAdded.length > 0 ? level.featsAdded.map((feat) => `${feat.label} (row ${feat.featId})`).join(', ') : 'ninguna dote nueva detectable en el diff del volcado'}`);
    reportLines.push(`- Habilidades subidas: ${level.skillsAdded.length > 0 ? level.skillsAdded.map((skill) => `${skill.label} +${skill.invested} (${skill.previousRank} -> ${skill.currentRank}) [row ${skill.skillId}]`).join(', ') : 'sin aumento detectable en el diff del volcado'}`);
    reportLines.push(`- Aumento/característica: ${level.abilityIncrease ?? 'sin aumento de característica en este nivel'}`);
    reportLines.push('');
  }

  reportLines.push('## Nota metodológica');
  reportLines.push('');
  reportLines.push('- La progresión sale del diff entre cada entrada de `LvlStatList` del BIC ya parseado.');
  reportLines.push('- Las etiquetas legibles de clases, dotes y habilidades se resolvieron cruzando los `sourceRow` del BIC con `compiled-classes.ts`, `compiled-feats.ts` y `compiled-skills.ts`.');
  reportLines.push(`- Evidencia estructural completa: \`${path.relative(root, dumpPath)}\`.`);

  await writeFile(reportPath, reportLines.join('\n'));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
