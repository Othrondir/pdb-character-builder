import { useEffect, useState } from 'react';
import { shellCopyEs } from '@planner/lib/copy/es';
import {
  canonicalIdRegex,
  type CanonicalId,
} from '@rules-engine/contracts/canonical-id';
import { useFeatStore } from './store';
import { FeatFamilyExpander } from './feat-family-expander';
import { extractFeatFamilyTargetLabel } from './family-labels';
import type {
  FeatBoardView,
  FeatOptionView,
  FeatListEntry,
  FeatFamilyView,
  FeatSlotKind,
} from './selectors';

const MIN_SEARCH_LENGTH = 3;

function normalizeFeatSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function resolveEntriesRowState(entries: FeatOptionView[]) {
  if (entries.some((entry) => entry.rowState === 'selectable')) {
    return {
      rowState: 'selectable' as const,
      blockedReason: null,
    };
  }

  const picked =
    entries.find((entry) => entry.rowState === 'blocked-prereq') ??
    entries.find((entry) => entry.rowState === 'blocked-budget') ??
    entries.find((entry) => entry.rowState === 'blocked-already-taken') ??
    entries[0];

  return {
    rowState: picked.rowState,
    blockedReason: picked.blockedReason,
  };
}

function filterFeatEntries(
  entries: FeatListEntry[],
  normalizedQuery: string,
): FeatListEntry[] {
  if (normalizedQuery.length < MIN_SEARCH_LENGTH) {
    return entries;
  }

  return entries.reduce<FeatListEntry[]>((filtered, entry) => {
    if (entry.kind === 'feat') {
      if (normalizeFeatSearch(entry.option.label).includes(normalizedQuery)) {
        filtered.push(entry);
      }

      return filtered;
    }

    const familyMatches = normalizeFeatSearch(entry.family.label).includes(
      normalizedQuery,
    );
    const matchedTargets = familyMatches
      ? entry.family.targets
      : entry.family.targets.filter((target) =>
          normalizeFeatSearch(target.label).includes(normalizedQuery),
        );

    if (matchedTargets.length === 0) {
      return filtered;
    }

    const { rowState, blockedReason } = resolveEntriesRowState(matchedTargets);
    filtered.push({
      kind: 'family',
      family: {
        ...entry.family,
        rowState,
        blockedReason,
        targets: matchedTargets,
        selectedTarget:
          entry.family.selectedTarget &&
          matchedTargets.some(
            (target) => target.featId === entry.family.selectedTarget?.featId,
          )
            ? entry.family.selectedTarget
            : null,
      },
    });

    return filtered;
  }, []);
}

interface FeatSheetProps {
  boardView: FeatBoardView;
  focusedFeatId: string | null;
  onFocusFeat: (featId: string | null) => void;
}

/**
 * Phase 12.4-07 (SPEC R5 / D-03) — scoped `.feat-picker__row` rendering.
 * Renders a state-aware custom button carrying:
 *   - `data-feat-id` (for RTL + DOM queries)
 *   - `aria-disabled` driven by `option.rowState !== 'selectable'`
 *   - `.feat-picker__row--blocked` + inline italic reason + pill badge on
 *     blocked-* rows (visibility-lock contract — never `display: none`)
 *   - `.feat-picker__row--chosen` on rows chosen at the active level (makes
 *     the re-expanded list legible after `Modificar selección`).
 */
function FeatPickerRow({
  option,
  focused,
  onSelect,
  onFocus,
  onRemove,
}: {
  option: FeatOptionView;
  focused: boolean;
  onSelect: (option: FeatOptionView) => void;
  onFocus: (featId: string) => void;
  onRemove: (featId: string) => void;
}) {
  const blocked = option.rowState !== 'selectable';
  const className = [
    'feat-picker__row',
    blocked ? 'feat-picker__row--blocked' : '',
    option.isChosenAtLevel ? 'feat-picker__row--chosen' : '',
    focused ? 'feat-picker__row--focused' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleClick = () => {
    onFocus(option.featId);
    // T-12.4-07-01: blocked rows have aria-disabled="true" AND we no-op
    // in the click handler — double guard in case the click lands somehow.
    if (!blocked) {
      onSelect(option);
    }
  };

  return (
    <div className="feat-picker__row-shell">
      <button
        aria-disabled={blocked ? 'true' : 'false'}
        className={className}
        data-feat-id={option.featId}
        onClick={handleClick}
        type="button"
      >
        <span className="feat-picker__label">{option.label}</span>
        {option.blockedReason?.reasonLabel ? (
          <em className="feat-picker__reason">
            {option.blockedReason.reasonLabel}
          </em>
        ) : null}
        {option.blockedReason?.pillLabel ? (
          <span className="feat-picker__pill">
            {option.blockedReason.pillLabel}
          </span>
        ) : null}
      </button>
      {option.isChosenAtLevel ? (
        <button
          aria-label={`${shellCopyEs.feats.removeActionLabel}: ${option.label}`}
          className="feat-picker__remove-action"
          data-remove-feat-id={option.featId}
          onClick={() => onRemove(option.featId)}
          type="button"
        >
          {shellCopyEs.feats.removeActionLabel}
        </button>
      ) : null}
    </div>
  );
}

/**
 * Phase 12.4-08 (SPEC R7 / CONTEXT D-05) — folded family row.
 * Carries `data-family-id` + `{N} objetivos` pill + blocked-state classes.
 * Click toggles the inline expander (handled by FeatEntryList).
 */
function FeatFamilyRow({
  family,
  expanded,
  onToggle,
  onRemove,
}: {
  family: FeatFamilyView;
  expanded: boolean;
  onToggle: (groupKey: string) => void;
  onRemove: (featId: string) => void;
}) {
  const blocked = family.rowState !== 'selectable';
  const hasSelection = family.selectedTarget !== null;
  const className = [
    'feat-picker__row',
    'feat-picker__row--family',
    blocked ? 'feat-picker__row--blocked' : '',
    hasSelection ? 'feat-picker__row--chosen' : '',
    expanded ? 'feat-picker__row--expanded' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const available = family.targets.filter(
    (t) => t.rowState !== 'blocked-already-taken',
  ).length;
  const pillLabel =
    available === 1
      ? shellCopyEs.feats.familyPillSingular
      : shellCopyEs.feats.familyPillPluralTemplate.replace(
          '{N}',
          String(available),
        );

  return (
    <div className="feat-picker__row-shell">
      <button
        aria-disabled={blocked ? 'true' : 'false'}
        aria-expanded={expanded ? 'true' : 'false'}
        className={className}
        data-family-id={family.groupKey}
        onClick={() => onToggle(family.groupKey)}
        type="button"
      >
        <span className="feat-picker__label">{family.label}</span>
        {family.selectedTarget ? (
          <em className="feat-picker__reason">
            {extractFeatFamilyTargetLabel(
              family.label,
              family.selectedTarget.label,
            )}
          </em>
        ) : null}
        <span className="feat-picker__pill feat-picker__pill--family">
          {pillLabel}
        </span>
      </button>
      {family.selectedTarget ? (
        <button
          aria-label={`${shellCopyEs.feats.removeActionLabel}: ${family.selectedTarget.label}`}
          className="feat-picker__remove-action"
          data-remove-feat-id={family.selectedTarget.featId}
          onClick={() => onRemove(family.selectedTarget!.featId)}
          type="button"
        >
          {shellCopyEs.feats.removeActionLabel}
        </button>
      ) : null}
    </div>
  );
}

/**
 * Phase 12.4-08 — mixed entry list. Each FeatListEntry is either a plain
 * feat row or a folded family row with an inline <fieldset> expander
 * rendered below when expanded.
 */
function FeatEntryList({
  entries,
  focusedFeatId,
  expandedFamilyId,
  onToggleFamily,
  onSelect,
  onFocus,
  onRemove,
}: {
  entries: FeatListEntry[];
  focusedFeatId: string | null;
  expandedFamilyId: string | null;
  onToggleFamily: (groupKey: string) => void;
  onSelect: (option: FeatOptionView) => void;
  onFocus: (featId: string) => void;
  onRemove: (featId: string) => void;
}) {
  return (
    <ul className="feat-picker__list" role="listbox">
      {entries.map((entry) => {
        if (entry.kind === 'feat') {
          return (
            <li className="feat-picker__item" key={entry.option.featId}>
              <FeatPickerRow
                focused={entry.option.featId === focusedFeatId}
                onFocus={onFocus}
                onRemove={onRemove}
                onSelect={onSelect}
                option={entry.option}
              />
            </li>
          );
        }
        const family = entry.family;
        const expanded = expandedFamilyId === family.groupKey;
        return (
          <li
            className={`feat-picker__item feat-picker__item--family${
              expanded ? ' feat-picker__item--family-expanded' : ''
            }`}
            key={family.groupKey}
          >
            <FeatFamilyRow
              family={family}
              expanded={expanded}
              onRemove={onRemove}
              onToggle={onToggleFamily}
            />
            {expanded ? (
              <FeatFamilyExpander
                family={family}
                onSelectTarget={onSelect}
                onClose={() => onToggleFamily(family.groupKey)}
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function FeatSheet({
  boardView,
  focusedFeatId,
  onFocusFeat,
}: FeatSheetProps) {
  // Phase 12.4-08 — which folded family row is currently expanded. Only one
  // expander open at a time; clicking an already-open family closes it.
  const [expandedFamilyId, setExpandedFamilyId] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState('');

  const setClassFeat = useFeatStore((s) => s.setClassFeat);
  const setGeneralFeat = useFeatStore((s) => s.setGeneralFeat);
  const clearClassFeat = useFeatStore((s) => s.clearClassFeat);
  const clearGeneralFeat = useFeatStore((s) => s.clearGeneralFeat);
  const featLevels = useFeatStore((s) => s.levels);

  const handleToggleFamily = (groupKey: string) => {
    setExpandedFamilyId((curr) => (curr === groupKey ? null : groupKey));
  };

  const activeLevel = boardView.activeSheet.level;

  useEffect(() => {
    setSearchValue('');
    setExpandedFamilyId(null);
  }, [activeLevel]);

  // UAT-2026-04-20 P4 — toggle semantics. Clicking a feat that is already
  // the active-level's class-bonus (or general) pick RELEASES the slot
  // instead of re-setting the same id. Second click = un-select.
  const currentRecord = featLevels.find((r) => r.level === activeLevel);

  const resolveSlotStatus = (slot: FeatSlotKind) =>
    boardView.slotStatuses.find((status) => status.slot === slot) ?? null;

  const classSlotStatus = resolveSlotStatus('class-bonus');
  const raceBonusSlotStatus = resolveSlotStatus('race-bonus');

  const hasRaceBonusSlot = raceBonusSlotStatus !== null;
  const currentRaceBonusFeatId = currentRecord?.bonusGeneralFeatIds[0] ?? null;

  const toGeneralStoreSlotIndex = (logicalSlotIndex: number) => {
    if (logicalSlotIndex === 0) {
      return 0;
    }

    return hasRaceBonusSlot ? logicalSlotIndex + 1 : logicalSlotIndex;
  };

  const getNextOpenGeneralSlotIndex = () => {
    for (
      let slotIndex = 0;
      slotIndex < boardView.activeSheet.generalSlotCount;
      slotIndex += 1
    ) {
      if (boardView.activeSheet.selectedGeneralFeatIds[slotIndex] === undefined) {
        return slotIndex;
      }
    }

    return null;
  };

  const setNextOpenGeneralFeat = (featId: CanonicalId) => {
    const logicalSlotIndex = getNextOpenGeneralSlotIndex();
    if (logicalSlotIndex === null) {
      return false;
    }

    setGeneralFeat(
      activeLevel,
      featId,
      toGeneralStoreSlotIndex(logicalSlotIndex),
    );
    return true;
  };

  const getSelectedGeneralIndex = (featId: CanonicalId) =>
    boardView.activeSheet.selectedGeneralFeatIds.indexOf(featId);

  const clearFeatFromActiveLevel = (featId: string) => {
    if (currentRecord?.classFeatId === featId) {
      clearClassFeat(activeLevel);
      return;
    }

    if (currentRaceBonusFeatId === featId) {
      clearGeneralFeat(activeLevel, 1);
      return;
    }

    if (!canonicalIdRegex.test(featId)) return;
    const selectedGeneralIndex = getSelectedGeneralIndex(featId as CanonicalId);
    if (selectedGeneralIndex >= 0) {
      clearGeneralFeat(
        activeLevel,
        toGeneralStoreSlotIndex(selectedGeneralIndex),
      );
    }
  };

  const isSlotOpen = (slot: FeatSlotKind) => {
    if (slot === 'class-bonus') {
      return classSlotStatus !== null && currentRecord?.classFeatId == null;
    }
    if (slot === 'race-bonus') {
      return raceBonusSlotStatus !== null && currentRaceBonusFeatId == null;
    }
    return getNextOpenGeneralSlotIndex() !== null;
  };

  const chooseNextCompatibleSlot = (option: FeatOptionView): FeatSlotKind | null =>
    (['class-bonus', 'race-bonus', 'general'] as const).find(
      (slot) => option.slotKinds.includes(slot) && isSlotOpen(slot),
    ) ?? null;

  const handleSelectFeat = (option: FeatOptionView) => {
    const featId = option.featId;
    onFocusFeat(featId);

    // Existing active-level choices use toggle semantics. The explicit
    // "Quitar" button calls the same clear path, so mouse users have both a
    // visible action and the fast second-click release.
    if (
      currentRecord?.classFeatId === featId ||
      currentRaceBonusFeatId === featId ||
      (canonicalIdRegex.test(featId) &&
        getSelectedGeneralIndex(featId as CanonicalId) >= 0)
    ) {
      clearFeatFromActiveLevel(featId);
      return;
    }

    if (!canonicalIdRegex.test(featId)) return;

    const nextSlot = chooseNextCompatibleSlot(option);
    if (nextSlot === 'class-bonus') {
      setClassFeat(activeLevel, featId as CanonicalId);
      return;
    }
    if (nextSlot === 'race-bonus') {
      setGeneralFeat(activeLevel, featId as CanonicalId, 1);
      return;
    }
    if (nextSlot === 'general') {
      setNextOpenGeneralFeat(featId as CanonicalId);
    }
  };

  const handleFocusFeat = (featId: string) => {
    onFocusFeat(featId);
  };

  const showFeatSection =
    boardView.counters.slots > 0 && boardView.featEntries.length > 0;
  const showSearch = showFeatSection;
  const normalizedQuery = normalizeFeatSearch(searchValue);
  const filteredFeatEntries = filterFeatEntries(
    boardView.featEntries,
    normalizedQuery,
  );

  const isEntrySelectable = (entry: FeatListEntry) =>
    entry.kind === 'feat'
      ? entry.option.rowState === 'selectable'
      : entry.family.rowState === 'selectable';

  const renderSplitEntries = (
    entries: FeatListEntry[],
    onSelect: (option: FeatOptionView) => void,
  ) => {
    const available = entries.filter(isEntrySelectable);
    const unavailable = entries.filter((e) => !isEntrySelectable(e));
    if (available.length === 0 && unavailable.length === 0) {
      return <p className="feat-picker__empty">{shellCopyEs.feats.noSearchResults}</p>;
    }
    return (
      <>
        {available.length > 0 ? (
          <div className="feat-picker__partition feat-picker__partition--available">
            <h4 className="feat-picker__partition-heading">
              {shellCopyEs.feats.availableHeading}
            </h4>
            <FeatEntryList
              entries={available}
              expandedFamilyId={expandedFamilyId}
              focusedFeatId={focusedFeatId}
              onFocus={handleFocusFeat}
              onRemove={clearFeatFromActiveLevel}
              onSelect={onSelect}
              onToggleFamily={handleToggleFamily}
            />
          </div>
        ) : null}
        {unavailable.length > 0 ? (
          <div className="feat-picker__partition feat-picker__partition--unavailable">
            <h4 className="feat-picker__partition-heading">
              {shellCopyEs.feats.unavailableHeading}
            </h4>
            <FeatEntryList
              entries={unavailable}
              expandedFamilyId={expandedFamilyId}
              focusedFeatId={focusedFeatId}
              onFocus={handleFocusFeat}
              onRemove={clearFeatFromActiveLevel}
              onSelect={onSelect}
              onToggleFamily={handleToggleFamily}
            />
          </div>
        ) : null}
      </>
    );
  };

  return (
    <aside className="planner-panel planner-panel--inner feat-sheet">
      {showSearch ? (
        <div className="feat-board__search">
          <input
            aria-label={shellCopyEs.feats.searchAriaLabel}
            minLength={MIN_SEARCH_LENGTH}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder={shellCopyEs.feats.searchPlaceholder}
            type="search"
            value={searchValue}
          />
          {searchValue.length > 0 ? (
            <button
              aria-label={shellCopyEs.feats.searchClearLabel}
              className="feat-board__search-clear"
              onClick={() => setSearchValue('')}
              type="button"
            >
              {shellCopyEs.feats.searchClearActionLabel}
            </button>
          ) : null}
        </div>
      ) : null}
      {showFeatSection ? (
        <section
          className={`feat-sheet__group${
            boardView.sequentialStep !== null
              ? ' feat-sheet__group--current'
              : ''
          }`}
          data-slot-section="feats"
        >
          <div className="feat-board__section-header">
            <h3 className="feat-board__section-heading">
              {shellCopyEs.feats.sectionAllFeats}
            </h3>
            {boardView.sequentialStep !== null ? (
              <span className="feat-board__section-pill">
                {shellCopyEs.feats.slotStatusCurrent}
              </span>
            ) : null}
          </div>
          {renderSplitEntries(filteredFeatEntries, handleSelectFeat)}
        </section>
      ) : null}
    </aside>
  );
}
