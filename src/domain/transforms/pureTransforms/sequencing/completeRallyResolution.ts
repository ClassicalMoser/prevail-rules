import type { GameState } from '@game';
import {
  getCurrentRallyResolutionState,
  getNextStepForResolveRally,
  getRallyingPlayer,
} from '@queries';
import { updateCleanupStep } from './updateCleanupStep';
import { updateRallyResolutionState } from './updateRallyResolutionState';

/**
 * Ends the rally the cleanup step is on, and moves cleanup past it: to the
 * second player's choice after the first player's rally, or to the end of
 * cleanup after the second's (§10.3.6).
 *
 * @param state - The game state, on a resolve-rally step of cleanup
 * @returns The game state with that rally complete and cleanup on its next step
 * @throws Error when cleanup is not on a resolve-rally step, or that rally has
 * not begun
 */
export function completeRallyResolution<S extends GameState>(state: S): S {
  // The rally the cleanup step is on, with its support check made and
  // whatever it routed recorded.
  const rallyingPlayer = getRallyingPlayer(state);
  const rally = getCurrentRallyResolutionState(state);

  // Nothing more is due in this rally: it burned its card, its units were
  // checked for support, and any rout they cost is paid (§10.4.7).
  const closed = updateRallyResolutionState(state, rallyingPlayer, {
    ...rally,
    completed: true,
  });

  // The first player finishes their rally before the second chooses whether
  // to rally (§10.3.6); after the second, cleanup is done.
  const nextStep = getNextStepForResolveRally(state);
  const advanced = updateCleanupStep(closed, nextStep);

  // The game with this rally over and the next step of cleanup begun.
  return advanced;
}
