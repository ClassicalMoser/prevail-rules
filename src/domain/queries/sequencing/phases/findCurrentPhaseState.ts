import type { GameState, PhaseState } from '@game';
import { isNone } from '@utils';

/**
 * The phase the round is in, or `undefined` before the first has begun.
 * Round 0 is setup and has no phases, so a caller that must tell setup from
 * play asks this; `getCurrentPhaseState` is the twin that insists.
 *
 * @param state - The game state
 * @returns The current phase state, or `undefined` during setup
 */
export function findCurrentPhaseState(
  state: GameState,
): PhaseState | undefined {
  // A round passes through five phases in order (§4); setup, round 0, has
  // none, and holds `'none'` instead.
  const current = state.currentRoundState.currentPhaseState;
  if (isNone(current)) {
    // Setup: the armies are being placed, and no phase is in progress.
    return undefined;
  }

  // The phase the round is in.
  return current;
}
