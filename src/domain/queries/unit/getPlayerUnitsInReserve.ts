import type { PlayerSide, UnitInstance } from '@entities';
import type { GameState } from '@game';
import { isFriendlyUnit } from './isFriendlyUnit';

/**
 * The units one side still holds in reserve: those it has not yet deployed.
 * Setup asks it to learn whether a side has placed its army (§3.5.1) and what
 * it has left to place; the no-units loss asks it to tell an army not yet
 * fielded from one destroyed (§11.4).
 *
 * @param state - The current game state
 * @param player - The side whose reserve to read
 * @returns That side's units in reserve, empty once it has deployed them all
 */
export function getPlayerUnitsInReserve(
  state: GameState,
  player: PlayerSide,
): UnitInstance[] {
  // The reserve holds both armies before deployment; only this side's units
  // are its own to place.
  const inReserve = state.reservedUnits.filter((unit) =>
    isFriendlyUnit(unit, player),
  );

  // This side's undeployed army; none once it has placed all of it.
  return inReserve;
}
