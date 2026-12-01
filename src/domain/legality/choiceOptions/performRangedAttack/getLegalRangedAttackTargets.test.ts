import { getSingleUnitWithPlacementAtCoordinate } from '@queries';
import {
  createGameState,
  createGameStateWithEngagedUnits,
  createTestUnit,
  placed,
  replaceBoard,
} from '@testing';
import { addUnitToBoard } from '@transforms';

import { getLegalRangedAttackTargets } from './getLegalRangedAttackTargets';

/**
 * A unit facing north from E-5 has D-4 to D-6 in its arc one space out, and
 * C-3 to C-7 two spaces out; row A is the northern edge.
 */
describe('getLegalRangedAttackTargets function', () => {
  it('offers the enemies in the arc within Range, and not a friend there', () => {
    // Black's Range-2 unit faces north. A white unit and a black one stand
    // in its arc.
    const state = createGameState([
      { coord: 'E-5', facing: 'north', player: 'black', range: 2 },
      { coord: 'D-5', facing: 'north', player: 'black' },
      { coord: 'C-7', facing: 'south', player: 'white' },
    ]);
    const shooter = getSingleUnitWithPlacementAtCoordinate(
      state.boardState,
      'E-5',
    );
    const enemy = getSingleUnitWithPlacementAtCoordinate(
      state.boardState,
      'C-7',
    );

    // Only the enemy is a target.
    expect(getLegalRangedAttackTargets(shooter, state)).toStrictEqual([enemy]);
  });

  it('offers no enemy outside the arc or beyond Range', () => {
    // Black's Range-1 unit faces north. One white unit is two spaces out,
    // another at its flank.
    const state = createGameState([
      { coord: 'E-5', facing: 'north', player: 'black', range: 1 },
      { coord: 'C-5', facing: 'south', player: 'white' },
      { coord: 'E-6', facing: 'west', player: 'white' },
    ]);
    const shooter = getSingleUnitWithPlacementAtCoordinate(
      state.boardState,
      'E-5',
    );

    expect(getLegalRangedAttackTargets(shooter, state)).toStrictEqual([]);
  });

  it('offers no enemy locked in a melee, even in the arc', () => {
    // A black unit and a white one are engaged on D-5, in front of Black's
    // free shooter on E-5.
    const engagedBlack = createTestUnit('black', { attack: 2 });
    const engagedWhite = createTestUnit('white', { attack: 2 });
    const engaged = createGameStateWithEngagedUnits(
      engagedBlack,
      engagedWhite,
      'D-5',
    );
    const shooter = placed(
      createTestUnit('black', { range: 2 }),
      'E-5',
      'north',
    );
    const state = replaceBoard(
      engaged,
      addUnitToBoard(engaged.boardState, shooter),
    );

    // You cannot shoot into a melee (§4.3.11 step 3, §7.4.2).
    expect(getLegalRangedAttackTargets(shooter, state)).toStrictEqual([]);
  });
});
