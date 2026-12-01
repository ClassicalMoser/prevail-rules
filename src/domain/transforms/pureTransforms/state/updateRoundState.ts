import type { GameState, RoundState } from '@game';

/**
 * Creates a new game state with the round state updated.
 * Handles the nested spreading required to update round state immutably.
 *
 * @param state - The current game state
 * @param roundState - The new round state to set
 * @returns A new game state with the updated round state
 */
export function updateRoundState<S extends GameState>(
  state: S,
  roundState: RoundState,
): S {
  // The whole round is replaced at once: a new round beginning, or the
  // round's record of what has happened in it growing.
  const withRound: S = {
    ...state,
    currentRoundState: roundState,
  };

  // The state with that round.
  return withRound;
}
