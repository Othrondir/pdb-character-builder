import { NwnFrame } from '@planner/components/ui/nwn-frame';
import { shellCopyEs } from '@planner/lib/copy/es';

import { useResumenViewModel } from './resumen-selectors';

const ABILITY_KEYS = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const;

interface GridEntryListProps {
  entries: readonly string[];
  emptyLabel: string;
}

function GridEntryList({ entries, emptyLabel }: GridEntryListProps) {
  if (entries.length === 0) {
    return <span className="level-grid-table__empty">{emptyLabel}</span>;
  }

  return (
    <ul className="level-grid-table__entries">
      {entries.map((entry) => (
        <li key={entry}>{entry}</li>
      ))}
    </ul>
  );
}

export function LevelGridBoard() {
  const model = useResumenViewModel();
  const copy = shellCopyEs.grid;
  const summaryCopy = shellCopyEs.resumen;
  const ancestry = [model.identity.raceLabel, model.identity.subraceLabel]
    .filter(Boolean)
    .join(' · ');

  return (
    <section className="level-grid-board" aria-label={copy.heading}>
      <header className="level-grid-board__header">
        <div>
          <h2>{copy.heading}</h2>
          <p>{copy.description}</p>
        </div>
        <span className="level-grid-board__dataset">
          {model.identity.datasetLabel}
        </span>
      </header>

      <div
        aria-label={copy.identityAria}
        className="level-grid-board__identity"
      >
        <span>{ancestry || summaryCopy.notAvailable}</span>
        <span aria-hidden="true">◆</span>
        <span>{model.identity.alignmentLabel}</span>
      </div>

      <NwnFrame className="level-grid-board__frame">
        <div
          aria-label={copy.tableAria}
          className="level-grid-board__scroll"
          role="region"
          tabIndex={0}
        >
          <table className="level-grid-table">
            <thead>
              <tr>
                <th
                  className="level-grid-table__sticky-level"
                  rowSpan={2}
                  scope="col"
                >
                  {summaryCopy.columnLabels.level}
                </th>
                <th
                  className="level-grid-table__sticky-class"
                  rowSpan={2}
                  scope="col"
                >
                  {summaryCopy.columnLabels.className}
                </th>
                <th colSpan={6} scope="colgroup">
                  {copy.columnGroups.abilities}
                </th>
                <th
                  className="level-grid-table__combat-start"
                  rowSpan={2}
                  scope="col"
                >
                  {summaryCopy.columnLabels.bab}
                </th>
                <th colSpan={3} scope="colgroup">
                  {copy.columnGroups.saves}
                </th>
                <th
                  className="level-grid-table__feats-start"
                  rowSpan={2}
                  scope="col"
                >
                  {copy.columnGroups.feats}
                </th>
                <th
                  className="level-grid-table__extra-start"
                  rowSpan={2}
                  scope="col"
                >
                  {copy.columnGroups.extra}
                </th>
              </tr>
              <tr>
                {ABILITY_KEYS.map((key) => (
                  <th className="level-grid-table__ability" key={key} scope="col">
                    {copy.abilityLabels[key]}
                  </th>
                ))}
                <th className="level-grid-table__saves-start" scope="col">
                  {summaryCopy.columnLabels.fortitude}
                </th>
                <th scope="col">{summaryCopy.columnLabels.reflex}</th>
                <th scope="col">{summaryCopy.columnLabels.will}</th>
              </tr>
            </thead>
            <tbody>
              {model.progression.map((row) => (
                <tr
                  className={row.classLabel ? 'is-configured' : undefined}
                  key={row.level}
                >
                  <th
                    className="level-grid-table__sticky-level"
                    scope="row"
                  >
                    {row.level}
                  </th>
                  <td className="level-grid-table__sticky-class">
                    {row.classLabel ?? summaryCopy.notAvailable}
                  </td>
                  {ABILITY_KEYS.map((key) => (
                    <td className="level-grid-table__number" key={key}>
                      {row.abilityScores[key]}
                    </td>
                  ))}
                  <td className="level-grid-table__combat-start level-grid-table__number">
                    {row.cumulativeBab ?? summaryCopy.notAvailable}
                  </td>
                  <td className="level-grid-table__saves-start level-grid-table__number">
                    {row.cumulativeFort ?? summaryCopy.notAvailable}
                  </td>
                  <td className="level-grid-table__number">
                    {row.cumulativeRef ?? summaryCopy.notAvailable}
                  </td>
                  <td className="level-grid-table__number">
                    {row.cumulativeWill ?? summaryCopy.notAvailable}
                  </td>
                  <td className="level-grid-table__feats-start level-grid-table__detail">
                    <GridEntryList
                      emptyLabel={summaryCopy.notAvailable}
                      entries={row.selectedFeatLabels}
                    />
                  </td>
                  <td className="level-grid-table__extra-start level-grid-table__detail">
                    <GridEntryList
                      emptyLabel={summaryCopy.notAvailable}
                      entries={row.extraLabels}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </NwnFrame>
    </section>
  );
}
