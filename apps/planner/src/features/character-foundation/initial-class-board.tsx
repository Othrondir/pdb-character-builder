import { DetailPanel } from '@planner/components/ui/detail-panel';
import { SelectionScreen } from '@planner/components/ui/selection-screen';
import { ClassPicker } from '@planner/features/level-progression/class-picker';
import { shellCopyEs } from '@planner/lib/copy/es';

/**
 * NWN1 chooses the level-1 class before point-buy. Keeping this as an origin
 * screen lets the existing progression store remain the single source of truth
 * for `levels[0].classId` while preserving the engine's creation order.
 */
export function InitialClassBoard() {
  return (
    <SelectionScreen title={shellCopyEs.stepper.stepTitles.class}>
      <ClassPicker
        baseOnly
        level={1}
        selectionDestination="attributes"
      />
      <DetailPanel
        title={shellCopyEs.progression.classSectionHeading}
        body={shellCopyEs.progression.startingClassHelper}
      />
    </SelectionScreen>
  );
}
