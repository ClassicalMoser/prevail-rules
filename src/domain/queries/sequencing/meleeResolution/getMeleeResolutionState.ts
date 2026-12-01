import type { GameState, MeleeResolutionState } from '@game';
import { isNone } from '@utils';
import { getResolveMeleePhaseState } from '../phases/getResolveMeleePhaseState';
import { findMeleeResolutionState } from './findMeleeResolutionState';

/**
 * Gets the melee resolution state from the resolve melee phase.
 * Assumes we're in resolveMelee phase with a melee resolution state (validation should happen elsewhere).
 *
 * @param state - The game state
 * @returns The melee resolution state
 * @throws Error if not in resolveMelee phase or melee resolution state is missing
 */
export function getMeleeResolutionState<S extends GameState>(
  state: S,
): MeleeResolutionState {
  // The melee being fought, if one is.
  const melee = findMeleeResolutionState(state);
  if (melee !== undefined) {
    // The melee being fought.
    return melee;
  }

  // Setup has no phase at all, so there is no Phase 4 to be in.
  if (isNone(state.currentRoundState.currentPhaseState)) {
    throw new Error('Not in resolveMelee phase');
  }

  // Melees are fought only in Phase 4; any other phase throws here, naming
  // the phase the round is in.
  getResolveMeleePhaseState(state);

  // In Phase 4 but between melees: the first player has still to choose the
  // next space, so there is no melee to read.
  throw new Error('No current melee resolution state');
}
