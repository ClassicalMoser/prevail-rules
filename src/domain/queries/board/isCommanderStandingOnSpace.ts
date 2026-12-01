import type { Board, PlayerSide } from '@entities';
import type { Coordinate } from '@ruleValues';
import { getBoardSpace } from './getBoardSpace';

/**
 * Whether a side's own commander stands on a space (§2.2.2). A commander
 * stands with units rather than occupying the space, so an enemy commander
 * on the same space does not count.
 *
 * Asked where a commander goes with its unit: when a unit retreats (§9.1.8),
 * when it routs (§4.2.8), and when it moves in Phase 3 (§4.3.10).
 *
 * @param board - The board, for the space's commanders
 * @param coordinate - The space asked about
 * @param side - The side whose commander is asked after
 * @returns Whether that side's commander stands on the space
 * @throws When the coordinate is not on the board
 */
export function isCommanderStandingOnSpace(
  board: Board,
  coordinate: Coordinate,
  side: PlayerSide,
): boolean {
  // The space, and the sides whose commanders stand on it.
  const { commanders } = getBoardSpace(board, coordinate);

  // Only the asked side's commander counts: another side's commander on the
  // same space is with its own units.
  const standing = commanders.includes(side);
  return standing;
}
