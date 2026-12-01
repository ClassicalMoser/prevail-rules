import type { GameState, ReverseState } from '@game';
import {
  getAttackApplyStateOfPlayer,
  getCurrentCommandResolutionState,
  getCurrentPhaseState,
  getReverseState,
} from '@queries';
import { updateAttackApplyState } from './updateAttackApplyState';

/**
 * Creates a new game state with the reverse state updated in an attack apply state.
 * Reverse only occurs in attack-apply context (ranged attack or melee resolution).
 *
 * @param state - The current game state
 * @param reverseState - The new reverse state to set
 * @returns A new game state with the updated reverse state
 */
export function updateReverseState<S extends GameState>(
  state: S,
  reverseState: ReverseState,
): S {
  // A unit is turned about only by an attack: a shot in Phase 3 or a melee
  // in Phase 4 (§7.5.1); no other phase has a reverse to write, and the read
  // of the attack's apply below refuses one.
  const phaseState = getCurrentPhaseState(state);

  // Only an attack's apply holds a reverse, so a movement has none.
  if (phaseState.phase === 'issueCommands') {
    // The unit's move or shot under way; between units nothing is reversing.
    const commandState = getCurrentCommandResolutionState(state);
    // An engagement turns a flanked defender (§6.3.4), but that is the
    // flank engagement's own rotation, not a reverse; during a move there is
    // no reverse to write.
    if (commandState.commandResolutionType !== 'rangedAttack') {
      throw new Error(
        `Reverse state update not expected in issueCommands (command type: ${commandState.commandResolutionType})`,
      );
    }
  }

  // The reversing unit's owner names the apply: a shot has one, and in a
  // melee each side has its own (§7.2.1).
  const reversingPlayer = reverseState.reversingUnit.playerSide;

  // This writer carries an open reverse forward; an attack that applied none
  // ('bypassed', which it will never resolve) has nothing to write onto.
  getReverseState(state, reversingPlayer);
  const apply = getAttackApplyStateOfPlayer(state, reversingPlayer);
  const written = updateAttackApplyState(state, { ...apply, reverseState });

  // The attack's results, holding the reverse as it now stands.
  return written;
}
