import type { GameState } from '@game';
import type { RetreatLocation } from './findRetreatLocation';
import { findRetreatLocation } from './findRetreatLocation';

/**
 * The retreat this player is making and the parent holding it, for a caller
 * that knows there is one.
 *
 * Finishing a retreat is sequenced after it was opened, and the parent decides
 * whether the front engagement closes with it, so a missing retreat there is a
 * sequencing fault rather than a quiet state of the game. Use
 * {@link findRetreatLocation} to ask whether the player is retreating at all.
 *
 * @param state - The game state
 * @param player - The player whose retreat to read
 * @returns That player's retreat and its parent
 * @throws Error when that player is not retreating
 */
export function getRetreatLocation(
  state: GameState,
  player: 'white' | 'black',
): RetreatLocation {
  const location = findRetreatLocation(state, player);
  // A retreat is carried out only after it was opened, so a player with none
  // open is a fault in the sequence, not a state of the game.
  if (location === undefined) {
    throw new Error(`No retreat is in play for ${player}`);
  }
  // The retreat this player's unit is making, and the parent holding it.
  return location;
}
