import type { AttackApplyState, MeleeResolutionState } from '@game';
import { areBothMeleeAppliesWritten } from '@queries/sequencing/meleeResolution/areBothMeleeAppliesWritten';
import { getMeleeAppliesInResolutionOrder } from '@queries/sequencing/meleeResolution/getMeleeAppliesInResolutionOrder';

/**
 * The melee attack apply still to close, in the order the attacks take effect.
 *
 * Once every stage of a melee's results has been carried out, each unit's
 * apply is closed in turn. The first player's attack takes effect first, so the second
 * player's unit is closed first (§7.5.6). Both the sequencer, asking what is
 * due, and the procedure that closes it ask this, so the order is written once.
 *
 * @param meleeState - The melee being sequenced.
 * @returns The first apply in resolution order not yet completed; `undefined`
 * if either apply is not yet written (the order is not known until both are),
 * or both are already complete.
 */
export function findNextMeleeAttackApplyToClose(
  meleeState: MeleeResolutionState,
): AttackApplyState | undefined {
  // Resolution order only applies once both applies have been opened.
  if (!areBothMeleeAppliesWritten(meleeState)) {
    // One side's attack is not yet measured, so neither can close.
    return undefined;
  }
  const appliesInOrder = getMeleeAppliesInResolutionOrder(meleeState);
  // The first unit in that order whose results are not yet closed off, or
  // none once both are.
  return appliesInOrder.find((apply) => !apply.completed);
}
