import { createEmptyGameState, createEmptySmallBoard } from '@factories';
import { deployCommander } from '@transforms';

import { isCommanderStandingOnSpace } from './isCommanderStandingOnSpace';

/**
 * Whether a side's own commander stands on a space. Another side's commander
 * on the same space is with its own units, and does not count.
 */
describe('isCommanderStandingOnSpace function', () => {
  it('is true on the space where the side deployed its commander', () => {
    // White's commander deploys on E-5.
    const state = deployCommander(
      createEmptyGameState('standard'),
      'white',
      'E-5',
    );

    // White's commander stands on E-5.
    expect(isCommanderStandingOnSpace(state.boardState, 'E-5', 'white')).toBe(
      true,
    );
  });

  it('is false on a space the commander does not stand on', () => {
    // White's commander deploys on E-5.
    const state = deployCommander(
      createEmptyGameState('standard'),
      'white',
      'E-5',
    );

    // It is not on the space beside.
    expect(isCommanderStandingOnSpace(state.boardState, 'E-6', 'white')).toBe(
      false,
    );
  });

  it('is false for a side whose commander is not there, though the other side stands on the space', () => {
    // Black's commander deploys on E-5.
    const state = deployCommander(
      createEmptyGameState('standard'),
      'black',
      'E-5',
    );

    // White's commander is not on E-5; Black's is.
    expect(isCommanderStandingOnSpace(state.boardState, 'E-5', 'white')).toBe(
      false,
    );
  });

  it('refuses a space the board does not have', () => {
    const board = createEmptySmallBoard();

    // I-1 is a space of the standard board, not the small one.
    expect(() => isCommanderStandingOnSpace(board, 'I-1', 'white')).toThrow(
      'Coordinate I-1 does not exist on small board.',
    );
  });
});
