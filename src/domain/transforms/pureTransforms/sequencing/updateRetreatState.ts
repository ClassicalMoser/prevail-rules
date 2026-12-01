import type { GameState, RetreatState } from '@game';
import {
  getAttackApplyStateOfPlayer,
  getCurrentCommandResolutionState,
  getCurrentPhaseState,
  getFrontEngagementStateFromMovement,
  isOpenSubstep,
} from '@queries';
import { updateAttackApplyState } from './updateAttackApplyState';
import { updateFrontEngagementResolutionState } from './updateFrontEngagementResolutionState';

/**
 * Creates a new game state with the retreat state updated.
 * Retreat can occur in:
 * - Ranged attack resolution (issueCommands phase)
 * - Front engagement during movement (issueCommands phase)
 * - Melee resolution (resolveMelee phase)
 *
 * @param state - The current game state
 * @param retreatState - The new retreat state to set
 * @returns A new game state with the updated retreat state
 */
export function updateRetreatState<S extends GameState>(
  state: S,
  retreatState: RetreatState,
): S {
  // A unit falls back after a shot or a front engagement in Phase 3, or after
  // a melee in Phase 4 (§6.3.2, §7.5); no other phase has a retreat to write,
  // and the read of the attack's apply below refuses one.
  const phaseState = getCurrentPhaseState(state);

  // A front engagement from a movement holds its own retreat.
  if (phaseState.phase === 'issueCommands') {
    // The unit's move or shot under way; between units nothing is retreating.
    const commandState = getCurrentCommandResolutionState(state);
    // A defender met head on may fall back if it is faster (§6.3.2); that
    // retreat belongs to the engagement, since no attack forced it.
    if (commandState.commandResolutionType === 'movement') {
      const engagement = getFrontEngagementStateFromMovement(state);
      // The engagement opens the retreat once the defender chooses to fall
      // back; this writer only carries an opened one forward.
      if (!isOpenSubstep(engagement.engagementResolutionState.retreatState)) {
        throw new Error('No retreat state found in front engagement');
      }
      const written = updateFrontEngagementResolutionState(state, {
        retreatState,
      });
      // The front engagement, holding the retreat as it now stands.
      return written;
    }
  }

  // Otherwise it sits on the apply of the attack that forced it.
  // The retreating unit's owner names the apply: a shot has one, and in a
  // melee each side has its own (§7.2.1).
  const apply = getAttackApplyStateOfPlayer(
    state,
    retreatState.retreatingUnit.playerSide,
  );
  // 'bypassed' is a retreat this attack will never resolve.
  if (!isOpenSubstep(apply.retreatState)) {
    throw new Error('No retreat state found in attack apply state');
  }
  const written = updateAttackApplyState(state, { ...apply, retreatState });

  // The attack's results, holding the retreat as it now stands.
  return written;
}
