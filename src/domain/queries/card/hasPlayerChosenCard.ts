import type { PlayerSide } from '@entities';
import type { CardState } from '@game';

/**
 * Whether a player has chosen the card they will play this round (§4.1.1). A
 * chosen card waits face down until both players have chosen. Every view of
 * the game can say whether a card waits, even where it cannot say which, so
 * this answers under any visibility.
 *
 * @param cardState - The card state, under any visibility
 * @param player - The player whose choice to check
 * @returns True when that player has a card waiting to be revealed
 */
export function hasPlayerChosenCard(
  cardState: CardState,
  player: PlayerSide,
): boolean {
  // A chosen card lies face down in `awaitingPlay`, even in a view that
  // cannot read it; an empty slot means the player is still choosing.
  const chosen = cardState[player].awaitingPlay !== null;

  // Whether this player still owes a card, or is waiting on the other.
  return chosen;
}
