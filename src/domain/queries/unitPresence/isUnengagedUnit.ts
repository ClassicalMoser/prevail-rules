import type { UnitWithPlacement } from '@entities';
import type { GameState } from '@game';
import { getBoardSpace } from '../board/getBoardSpace';
import { isSameUnitInstance } from '../unit/unitEquivalence';
import { hasSingleUnit } from './hasSingleUnit';

/**
 * True when the unit occupies its coordinate alone (not engaged).
 *
 * An engaged unit is locked in its fight and can neither shoot nor support
 * a shot (§4.3.11, §6.1.2), so a shooter and each supporter must stand alone.
 *
 * @param gameState - The game, for its board
 * @param unitWithPlacement - The unit, and the space it is said to stand on
 * @returns True when that space holds this unit and nothing else
 * @throws Error when the placement names a coordinate that is not on the board
 */
export function isUnengagedUnit(
  gameState: GameState,
  unitWithPlacement: UnitWithPlacement,
): boolean {
  // The space the placement names.
  const space = getBoardSpace(
    gameState.boardState,
    unitWithPlacement.placement.coordinate,
  );

  // Alone there: a space holding two units holds an engagement (§2.2.1).
  // And the one unit there is this unit, so a placement that names another
  // unit's space does not pass for this one standing free.
  const standsAlone =
    hasSingleUnit(space.unitPresence) &&
    isSameUnitInstance(space.unitPresence.unit, unitWithPlacement.unit);

  // Whether the unit is free of any fight.
  return standsAlone;
}
