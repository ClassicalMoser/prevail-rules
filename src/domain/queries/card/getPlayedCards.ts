import type { CommandCard, PlayerSide } from '@entities';
import type { CardState } from '@game';

/**
 * The cards a player has played in earlier rounds, which a rally burns from
 * (§10.3.2). Played cards lie face up, so every view of the game holds the
 * pile in full, a seat's own and its opponent's alike.
 *
 * @param cardState - The card state, under any visibility
 * @param player - The player whose played pile to read
 * @returns That player's played cards; empty when none has been played
 */
export function getPlayedCards(
  cardState: CardState,
  player: PlayerSide,
): CommandCard[] {
  // Only hands and the face-down chosen card are secret (§1.4), so the
  // played pile reads the same under every visibility.
  const { played } = cardState[player];

  // The cards a rally could burn, and the rest it would take back to hand.
  return played;
}
