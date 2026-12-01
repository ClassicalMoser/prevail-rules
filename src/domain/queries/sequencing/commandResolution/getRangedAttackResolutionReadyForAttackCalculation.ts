import type { UnitInstance } from '@entities';
import type { GameState, RangedAttackResolutionState } from '@game';
import { isResolved, throwIfPending } from '@utils';
import { getRangedAttackResolutionState } from './getRangedAttackResolutionState';

/**
 * A shot that is ready to be measured: the shot itself, with the target and
 * the supporters it names read out of their `'pending'` slots.
 */
export interface RangedAttackReadyForAttackCalculation {
  /** The shot being measured, as the Shoot order holds it. */
  rangedAttackState: RangedAttackResolutionState;
  /** The unit being shot at, named by now. */
  defendingUnit: UnitInstance;
  /** The units spending their own shots on this one, named by now. */
  supportingUnits: UnitInstance[];
}

/**
 * Narrowing helper for ranged attack-value generation, the shot's twin of
 * `getMeleeResolutionReadyForAttackCalculation`: both players have committed
 * a card or declined, the target and supporters are named, and no
 * attack-apply has been written yet.
 *
 * @param state - The game, carrying out a Shoot order
 * @returns The shot, with its target and supporters read out
 * @throws Error if not carrying out a ranged attack, if either commitment is
 * pending, if the attack apply already exists, or if the target or the
 * supporters are not yet named
 */
export function getRangedAttackResolutionReadyForAttackCalculation(
  state: GameState,
): RangedAttackReadyForAttackCalculation {
  // The shot under way; asking outside a Shoot order throws there.
  const rangedAttackState = getRangedAttackResolutionState(state);

  // The shooter commits before it aims, and the target's owner after the
  // target is named (§4.3.11 steps 2 and 5, §7.4.5); the shot is measured
  // only once both have committed a card or declined.
  if (rangedAttackState.attackingCommitment.commitmentType === 'pending') {
    throw new Error('Attacking commitment is still pending');
  }

  if (rangedAttackState.defendingCommitment.commitmentType === 'pending') {
    throw new Error('Defending commitment is still pending');
  }

  // A shot is measured once; its result is already written if the apply is.
  if (isResolved(rangedAttackState.attackApplyState)) {
    throw new Error('Attack apply state already exists');
  }

  // The target and supporters are named before the target's owner commits
  // (§4.3.11 steps 3–5), and that commitment is complete, so they are
  // written by now.
  const defendingUnit = throwIfPending(
    rangedAttackState.defendingUnit,
    'The target of the shot has not been named',
  );

  // Play names the supporters with the target, in one choice, so these two
  // throws are reached only from a state play cannot build.
  const supportingUnits = throwIfPending(
    rangedAttackState.supportingUnits,
    'The supporters of the shot have not been named',
  );

  // The shot, with its target and supporters ready to measure against.
  const ready: RangedAttackReadyForAttackCalculation = {
    defendingUnit,
    rangedAttackState,
    supportingUnits,
  };
  return ready;
}
