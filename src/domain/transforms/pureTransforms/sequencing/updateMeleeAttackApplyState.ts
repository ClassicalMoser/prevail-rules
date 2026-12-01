import type { PlayerSide } from '@entities';
import type { AttackApplyState, GameState } from '@game';
import { getMeleeResolutionState, hasInitiative } from '@queries';
import { updateMeleeResolutionState } from './updateMeleeResolutionState';

/**
 * Creates a new game state with the apply of the attack on one player's unit updated in melee resolution.
 * Uses queries internally to navigate to the attack apply state.
 *
 * @param state - The current game state
 * @param defendingPlayer - The player whose unit takes the attack
 * @param attackApplyState - The new attack apply state to set
 * @returns A new game state with the updated attack apply state
 *
 * @example
 * ```ts
 * const newState = updateMeleeAttackApplyState(state, 'white', {
 *   ...getMeleeAttackApplyState(state, 'white'),
 *   completed: true,
 * });
 * ```
 */
export function updateMeleeAttackApplyState<S extends GameState>(
  state: S,
  defendingPlayer: PlayerSide,
  attackApplyState: AttackApplyState,
): S {
  // Melees are only fought in Phase 4, one at a time; asked elsewhere, or
  // between melees, this throws.
  const meleeState = getMeleeResolutionState(state);

  // Both units strike at once and both may take results (§7.2.1), so each
  // has its own apply. The slots are named for whose unit takes the blow:
  // the first player's unit, or the second's.
  // TODO(composition): the owner-to-slot choice is the write twin of
  // `findMeleeAttackApplyState`. A read answers the slot's value and cannot
  // name the slot to write, so the choice is still made here.
  const newMeleeState = {
    ...meleeState,
    ...(hasInitiative(state, defendingPlayer)
      ? { attackOnFirstPlayerApplyState: attackApplyState }
      : { attackOnSecondPlayerApplyState: attackApplyState }),
  };

  // The melee, with that side's results, back in Phase 4.
  const updated = updateMeleeResolutionState(state, newMeleeState);

  // Phase 4 with that unit's results as they now stand.
  return updated;
}
