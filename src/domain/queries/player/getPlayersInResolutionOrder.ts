import type { PlayerSide } from '@entities';
import type { GameState } from '@game';
import { getOtherPlayer } from './getOtherPlayer';

/**
 * The two players in the order their units suffer an attack's results: the
 * second player first, then the first (§7.5.6).
 *
 * Both sides strike at once, but the first player's attack takes effect first,
 * so it is the second player's unit that retreats, reverses or routs first.
 * `findRetreatAwaitingMove`, `findRetreatAwaitingChoice` and
 * `findRetreatAwaitingRout` walk the players in this order to name the retreat
 * the game is waiting on. `getMeleeAppliesInResolutionOrder` holds the same
 * order by slot.
 *
 * @param state - The game state, for who holds the initiative
 * @returns The second player, then the first player
 */
export function getPlayersInResolutionOrder(
  state: GameState,
): [PlayerSide, PlayerSide] {
  // The side holding the initiative is the first player (§4.1.5).
  const firstPlayer = state.currentInitiative;

  // The first player's attack takes effect first, so the other side's unit is
  // the one to suffer first (§7.5.6).
  const secondPlayer = getOtherPlayer(firstPlayer);

  // The unit that suffers first, then the one that suffers after it.
  return [secondPlayer, firstPlayer];
}
