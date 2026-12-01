import { createEmptyGameState } from '@factories';
import { createTestUnit, withReservedUnits } from '@testing';

import { getPlayerUnitsInReserve } from './getPlayerUnitsInReserve';

/**
 * A side's reserve is the part of its army not yet deployed: setup places it
 * (§3.5.1), and a side holding some is not a destroyed one (§11.4).
 */
describe('getPlayerUnitsInReserve function', () => {
  it("gives one side's reserve and none of the other's", () => {
    // Two white units and a black one wait in reserve.
    const white1 = createTestUnit('white', { instanceNumber: 1 });
    const white2 = createTestUnit('white', { instanceNumber: 2 });
    const black = createTestUnit('black');
    const state = withReservedUnits(createEmptyGameState('standard'), [
      white1,
      black,
      white2,
    ]);

    // White's two, in the order the reserve holds them, and not Black's.
    expect(getPlayerUnitsInReserve(state, 'white')).toStrictEqual([
      white1,
      white2,
    ]);
  });

  it('gives nothing for a side that has deployed its whole army', () => {
    // Only White still has a unit in reserve.
    const state = withReservedUnits(createEmptyGameState('standard'), [
      createTestUnit('white'),
    ]);

    expect(getPlayerUnitsInReserve(state, 'black')).toStrictEqual([]);
  });
});
