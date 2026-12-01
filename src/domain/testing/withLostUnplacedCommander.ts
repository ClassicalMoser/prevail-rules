import type { PlayerSide } from '@entities';
import type { GameState } from '@game';
import { deriveGameStateIndex } from '@queries';

/**
 * A game state with one side's commander filed as lost without ever having
 * stood on the board, for a spec of a reader that must answer for a fallen
 * commander. `withLostCommander` reaches the same state by deploying the
 * commander and defeating it where it stands, which asks the very readers a
 * spec of them cannot lean on.
 *
 * @param state - The game whose commander is lost
 * @param side - The side whose commander is lost
 * @returns The state with that commander among the lost and filed as lost, the board as it was
 */
export function withLostUnplacedCommander<S extends GameState>(
  state: S,
  side: PlayerSide,
): S {
  // Lost for good: among the lost commanders, as a defeat leaves it (§4.2.8).
  const record: S = {
    ...state,
    lostCommanders: [...state.lostCommanders, side],
  };

  // Filed as lost in the index, which the record now calls for. Written this
  // way so that nothing asks where the commander stood.
  const lost: S = { ...record, index: deriveGameStateIndex(record) };

  // The game, that side's inspiration ranges reaching nobody now (§4.2.8).
  return lost;
}
