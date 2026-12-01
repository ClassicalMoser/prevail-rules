import { createEmptyGameState } from '@factories';
import { getCleanupPhaseState } from '@queries';
import { createCleanupPhaseState, createRallyResolutionState } from '@testing';
import { throwIfPending } from '@utils';

import { updateCurrentInitiative } from '../state/updateCurrentInitiative';
import { updatePhaseState } from '../state/updatePhaseState';
import { completeRallyResolution } from './completeRallyResolution';

/**
 * A rally ends once its support check is made and any rout it cost is paid.
 * The first player's rally is followed by the second player's choice; the
 * second player's is the last thing in cleanup (§10.3.6).
 */
describe('completeRallyResolution function', () => {
  // White holds the initiative, so white rallies first and black second.
  const base = updateCurrentInitiative(
    createEmptyGameState('standard'),
    'white',
  );

  it('ends the first player’s rally and hands cleanup to the second player’s choice', () => {
    const resolving = updatePhaseState(
      base,
      createCleanupPhaseState({
        step: 'firstPlayerResolveRally',
        firstPlayerRallyResolutionState: createRallyResolutionState({
          playerRallied: true,
          rallyResolved: true,
        }),
      }),
    );

    const phase = getCleanupPhaseState(completeRallyResolution(resolving));

    // White's rally is the first slot, and black decides next.
    expect(phase.step).toBe('secondPlayerChooseRally');
    const rally = throwIfPending(
      phase.firstPlayerRallyResolutionState,
      'rally',
    );
    expect(rally.completed).toBe(true);
  });

  it('ends the second player’s rally and finishes cleanup', () => {
    const resolving = updatePhaseState(
      base,
      createCleanupPhaseState({
        step: 'secondPlayerResolveRally',
        secondPlayerRallyResolutionState: createRallyResolutionState({
          playerRallied: true,
          rallyResolved: true,
        }),
      }),
    );

    const phase = getCleanupPhaseState(completeRallyResolution(resolving));

    // Black's rally is the second slot, and nothing follows it.
    expect(phase.step).toBe('complete');
    const rally = throwIfPending(
      phase.secondPlayerRallyResolutionState,
      'rally',
    );
    expect(rally.completed).toBe(true);
  });

  it('throws on a cleanup step that carries out no rally', () => {
    // White is still choosing whether to rally.
    const choosing = updatePhaseState(
      base,
      createCleanupPhaseState({ step: 'firstPlayerChooseRally' }),
    );

    expect(() => completeRallyResolution(choosing)).toThrow(
      'Not in a resolveRally step: firstPlayerChooseRally',
    );
  });
});
