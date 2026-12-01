import type { GameState, RetreatState, RoutState } from '@game';
import { getRetreatState } from '@queries';
import { updateRetreatState } from './updateRetreatState';

/**
 * Creates a new game state with the rout state updated within a retreat state.
 * Handles both ranged attack resolution (issueCommands phase) and melee resolution (resolveMelee phase).
 * It writes the rout only; the retreat holding it closes in `settleRout`.
 * Uses composed retreat-state query and updateRetreatState to avoid repetition.
 *
 * @param state - The current game state
 * @param routState - The new rout state to set
 * @returns A new game state with the updated rout state
 *
 * @example
 * ```ts
 * const routState = createOpenedRoutState('white', [unit]);
 * const newState = updateRetreatRoutState(state, routState);
 * ```
 */
export function updateRetreatRoutState<S extends GameState>(
  state: S,
  routState: RoutState,
): S {
  // A unit that must retreat and cannot routs instead (§9.1.6), and the
  // retreat holds that rout. The routing player names the retreat: in a
  // melee each side may be falling back. With none for them, this throws.
  const currentRetreat: RetreatState = getRetreatState(state, routState.player);

  // The rout goes inside that retreat, wherever the retreat itself sits; the
  // retreat stays open until the rout is paid.
  const newState = updateRetreatState(state, {
    ...currentRetreat,
    routState,
  });

  // The retreat, holding the rout as it now stands.
  return newState;
}
