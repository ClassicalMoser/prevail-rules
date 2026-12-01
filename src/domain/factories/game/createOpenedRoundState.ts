import type { RoundState } from '@game';
import { createOpenedPlayCardsPhaseState } from '@factories/phases';

/**
 * A round as it opens: nothing commanded, no phase finished, and the phase
 * it begins in. `createEmptyGameState` opens round 0 with it and
 * `applyRoundEndEvent` opens every round after.
 *
 * @param roundNumber - The round being opened; 0 is setup
 * @returns The round, before anything in it has happened
 */
export function createOpenedRoundState(roundNumber: number): RoundState {
  // Setup is round 0 and has no phases; every round played after it opens on
  // both players choosing a card in secret (§4.1.1).
  const currentPhaseState =
    roundNumber === 0 ? 'none' : createOpenedPlayCardsPhaseState();

  // Nothing carries into a round that is just opening: no unit has been
  // ordered yet, since a unit is ordered once a round (§4.3.6), and no phase
  // is finished.
  const opened: RoundState = {
    commandedUnits: [],
    completedPhases: [],
    currentPhaseState,
    roundNumber,
  };

  // The round, at its first step.
  return opened;
}
