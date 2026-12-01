import { getSingleUnitWithPlacementAtCoordinate } from '../board/getSingleUnitWithPlacementAtCoordinate';
import {
  createGameState,
  createGameStateWithEngagedUnits,
  createTestUnit,
  placed,
} from '@testing';

import { isUnengagedUnit } from './isUnengagedUnit';

/**
 * A unit is free to shoot or support a shot only while it stands alone in
 * its space; two units in one space are engaged (§2.2.1, §6.1.2).
 */
describe('isUnengagedUnit function', () => {
  it('a unit alone in its space is unengaged', () => {
    const state = createGameState([
      { coord: 'E-5', facing: 'north', player: 'black' },
    ]);
    const unit = getSingleUnitWithPlacementAtCoordinate(
      state.boardState,
      'E-5',
    );

    expect(isUnengagedUnit(state, unit)).toBe(true);
  });

  it('a unit sharing its space with an enemy is engaged', () => {
    // Black's unit and White's are locked together on E-5.
    const black = createTestUnit('black', { attack: 2 });
    const white = createTestUnit('white', { attack: 2 });
    const state = createGameStateWithEngagedUnits(black, white, 'E-5');

    expect(isUnengagedUnit(state, placed(black, 'E-5', 'north'))).toBe(false);
  });

  it('a placement on a space where another unit stands alone does not pass for this unit', () => {
    // Black's first unit stands on E-5; the placement names its second unit
    // there, as a stale placement might.
    const state = createGameState([
      { coord: 'E-5', facing: 'north', player: 'black', attack: 2 },
    ]);
    const other = createTestUnit('black', { attack: 2, instanceNumber: 2 });

    expect(isUnengagedUnit(state, placed(other, 'E-5', 'north'))).toBe(false);
  });
});
