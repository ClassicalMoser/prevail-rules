import type { EngagementState } from '@game';
import {
  createBoardWithEngagedUnits,
  createBoardWithUnits,
  createFlankEngagementState,
  createFrontEngagementState,
  createGameStateResolvingCommand,
  createGameStateWithBoard,
  createMovementResolutionState,
  createTestUnit,
  placed,
} from '@testing';
import { getFrontEngagementDefender } from './getFrontEngagementDefender';

/**
 * A black unit has walked into a white one on E-5. The defender is the one
 * that was already there, whichever side the mover is on (§6.1.3).
 */
describe('getFrontEngagementDefender function', () => {
  /** White's unit, standing on E-5 when the mover walked in. */
  const defender = createTestUnit('white');

  /** Black's unit, which has walked into it head-on. */
  const mover = createTestUnit('black', { instanceNumber: 2 });

  it('returns the unit of the other side standing in the space the move ended in', () => {
    // The two stand engaged on E-5, the defender facing north and the mover
    // opposite it; the move ended on that space.
    const board = createBoardWithEngagedUnits(defender, mover, 'E-5');
    const base = createGameStateWithBoard(board);
    const movement = createMovementResolutionState(base, {
      engagementState: createFrontEngagementState(),
      movingUnit: mover,
      targetPlacement: { coordinate: 'E-5', facing: 'south' },
    });
    const state = createGameStateResolvingCommand(movement, base);

    expect(getFrontEngagementDefender(state)).toStrictEqual({
      placement: { coordinate: 'E-5', facing: 'north' },
      unit: defender,
    });
  });

  it('throws when no unit of the other side stands in the space', () => {
    // Only the mover is on the board: a front engagement keeps both units in
    // the space until the defender falls back, so the board has lost one.
    const board = createBoardWithUnits([placed(mover, 'E-5', 'south')]);
    const base = createGameStateWithBoard(board);
    const movement = createMovementResolutionState(base, {
      engagementState: createFrontEngagementState(),
      movingUnit: mover,
      targetPlacement: { coordinate: 'E-5', facing: 'south' },
    });
    const state = createGameStateResolvingCommand(movement, base);

    expect(() => getFrontEngagementDefender(state)).toThrow(
      'No defender stands in the engaged space',
    );
  });

  it('throws when the move has not been written', () => {
    // An engagement opens only from a written move, so an unwritten end
    // space under a front engagement is a fault in whatever wrote it.
    const board = createBoardWithEngagedUnits(defender, mover, 'E-5');
    const base = createGameStateWithBoard(board);
    const movement = createMovementResolutionState(base, {
      engagementState: createFrontEngagementState(),
      movingUnit: mover,
      targetPlacement: 'pending',
    });
    const state = createGameStateResolvingCommand(movement, base);

    expect(() => getFrontEngagementDefender(state)).toThrow(
      'The move has not been written yet',
    );
  });

  it('throws when the engagement is not a front one', () => {
    // A defender met from the flank may not fall back, so it is not the
    // defender of a front engagement.
    const flank: EngagementState = createFlankEngagementState();
    const board = createBoardWithEngagedUnits(defender, mover, 'E-5');
    const base = createGameStateWithBoard(board);
    const movement = createMovementResolutionState(base, {
      engagementState: flank,
      movingUnit: mover,
      targetPlacement: { coordinate: 'E-5', facing: 'south' },
    });
    const state = createGameStateResolvingCommand(movement, base);

    expect(() => getFrontEngagementDefender(state)).toThrow(
      'Engagement type is not front',
    );
  });
});
