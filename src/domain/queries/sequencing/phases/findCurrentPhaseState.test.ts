import { createEmptyGameState } from '@factories';
import { createPlayCardsPhaseState } from '@testing';
import { updatePhaseState } from '@transforms';

import { findCurrentPhaseState } from './findCurrentPhaseState';

/** A round passes through its five phases in order (§4); setup has none. */
describe('findCurrentPhaseState function', () => {
  it('returns the phase the round is in', () => {
    // The phase this test installed. The reader returns that same object.
    const phase = createPlayCardsPhaseState({ step: 'assignInitiative' });
    const state = updatePhaseState(createEmptyGameState('standard'), phase);

    // Phase 1, as installed.
    expect(findCurrentPhaseState(state)).toBe(phase);
  });

  it('answers undefined during setup, before the first phase', () => {
    // An empty game is round 0, setup, which has no phase.
    const state = createEmptyGameState('standard');

    expect(findCurrentPhaseState(state)).toBeUndefined();
  });
});
