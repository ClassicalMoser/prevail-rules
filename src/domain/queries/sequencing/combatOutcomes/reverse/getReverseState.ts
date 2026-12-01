import type { PlayerSide } from '@entities';
import type { GameState, ReverseState } from '@game';
import { throwIfBypassed } from '@utils';
import { getAttackApplyStateOfPlayer } from '../attackApply/getAttackApplyStateOfPlayer';
import { getReverseStateFromAttackApply } from './getReverseStateFromAttackApply';

/**
 * The reverse this player's unit is owed, for a caller that knows there is one.
 *
 * A reverse sits on the attack whose results the unit is taking, and the
 * caller holds the unit's owner, not the kind of attack. Writing the reverse
 * and resolving it are both sequenced after the attack opened it, so a missing
 * one there is a sequencing fault rather than a quiet state of the game.
 *
 * @param state - The game state, resolving an attack
 * @param player - The player whose unit the reverse is about
 * @returns That player's reverse
 * @throws Error when the attack has not opened its apply, when the reverse is
 * due and not yet opened, or when the attack applied no reverse to that player
 */
export function getReverseState(
  state: GameState,
  player: PlayerSide,
): ReverseState {
  // The attack whose results this player's unit is taking: the shot's one
  // apply, or in a melee the apply on this player's side.
  const attackApplyState = getAttackApplyStateOfPlayer(state, player);

  // An attack that did not reach the unit's Reverse has none, and a caller
  // asking for one then is out of sequence.
  const reverseState = throwIfBypassed(
    getReverseStateFromAttackApply(attackApplyState),
    `No reverse is in play for ${player}`,
  );

  // The reverse this player's unit is owed.
  return reverseState;
}
