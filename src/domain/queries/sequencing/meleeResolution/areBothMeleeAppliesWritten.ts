import type { MeleeResolutionState } from '@game';
import { isResolved } from '@utils';

/**
 * Whether the blows of both units in a melee have been measured, so that each
 * unit has an attack apply holding its results.
 *
 * A melee is simultaneous (§7.2.1): both attack values are counted from the
 * board as it stands before either unit is touched, and the one
 * `resolveMelee` effect writes both applies. The sequencer asks this to tell a
 * melee still to be fought from one whose results are being carried out, and
 * no apply can be closed before both exist.
 *
 * @param meleeState - The melee being fought
 * @returns Whether both applies are written
 */
export function areBothMeleeAppliesWritten(
  meleeState: MeleeResolutionState,
): boolean {
  // Each unit's results, measured on it by the other's blow; 'pending' until
  // the melee is fought. Both are written together, so one without the other
  // is a half-written melee and is not taken for a fought one.
  const bothWritten =
    isResolved(meleeState.attackOnFirstPlayerApplyState) &&
    isResolved(meleeState.attackOnSecondPlayerApplyState);

  // Whether the melee has been fought.
  return bothWritten;
}
