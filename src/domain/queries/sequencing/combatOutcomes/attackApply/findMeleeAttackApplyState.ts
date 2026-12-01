import type { PlayerSide } from '@entities';
import type { AttackApplyState, GameState, MeleeResolutionState } from '@game';
import { hasInitiative } from '@queries/player/hasInitiative';

/**
 * The apply of the attack on one player's unit in a melee, or `'pending'`
 * while the blow on that unit is not yet measured. Never throws.
 * `getMeleeAttackApplyState` is the twin that insists; the routers that look
 * for a retreat or a rout read this, because a blow not yet measured is an
 * ordinary answer for them.
 *
 * @param state - The game state, for who is the first player
 * @param meleeState - The melee being fought
 * @param defendingPlayer - The player whose unit takes the attack
 * @returns The apply of the attack on that player's unit, or `'pending'`
 */
export function findMeleeAttackApplyState(
  state: GameState,
  meleeState: MeleeResolutionState,
  defendingPlayer: PlayerSide,
): AttackApplyState | 'pending' {
  // The slots are named for whose unit holds the result: the first player's
  // unit is in the first slot (§7.2.1), so the owner picks the slot.
  if (hasInitiative(state, defendingPlayer)) {
    // The first player's unit, as the second player's blow leaves it.
    return meleeState.attackOnFirstPlayerApplyState;
  }

  // The second player's unit, as the first player's blow leaves it.
  return meleeState.attackOnSecondPlayerApplyState;
}
