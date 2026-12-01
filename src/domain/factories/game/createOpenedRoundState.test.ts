import { createOpenedRoundState } from './createOpenedRoundState';

/** A round as it opens: round 0 is setup, every later round starts in Phase 1. */
describe('createOpenedRoundState function', () => {
  it('opens round 0, setup, with no phase and nothing done', () => {
    expect(createOpenedRoundState(0)).toStrictEqual({
      commandedUnits: [],
      completedPhases: [],
      currentPhaseState: 'none',
      roundNumber: 0,
    });
  });

  it('opens a played round on both players choosing a card', () => {
    expect(createOpenedRoundState(3)).toStrictEqual({
      commandedUnits: [],
      completedPhases: [],
      currentPhaseState: { phase: 'playCards', step: 'chooseCards' },
      roundNumber: 3,
    });
  });
});
