import type { GameState, RangedAttackResolutionState } from '@game';
import {
  createAttackApplyStateWithNothingDue,
  createGameStateResolvingCommand,
  createGameStateWithUnits,
  createRangedAttackResolutionState,
  createTestUnit,
  placed,
} from '@testing';

import { getRangedAttackResolutionReadyForAttackCalculation } from './getRangedAttackResolutionReadyForAttackCalculation';

/** Black's skirmisher, the shooter. */
const skirmisher = createTestUnit('black', { attack: 2, range: 2 });

/** White's cavalry, the target. */
const cavalry = createTestUnit('white', { attack: 4 });

/** A second black skirmisher, supporting the shot. */
const supporter = createTestUnit('black', {
  attack: 2,
  instanceNumber: 2,
  range: 2,
});

/**
 * Black's skirmisher on C-5 facing south, with White's cavalry two spaces
 * ahead on E-5, in the middle of this shot. By default both players have
 * declined to commit, the target is named, and one supporter stands by.
 *
 * @param progress - The parts of the shot the case sets
 * @returns The game, carrying out that shot
 */
function shootingCavalry(
  progress: Partial<RangedAttackResolutionState> = {},
): GameState {
  // The shooter, its supporter and the target where they stand.
  const board = createGameStateWithUnits([
    placed(skirmisher, 'C-5', 'south'),
    placed(supporter, 'C-6', 'south'),
    placed(cavalry, 'E-5', 'north'),
  ]);

  // The shot, as far as play has written it.
  const shot = createRangedAttackResolutionState(board, {
    attackingCommitment: { commitmentType: 'declined' },
    attackingUnit: skirmisher,
    defendingCommitment: { commitmentType: 'declined' },
    defendingUnit: cavalry,
    supportingUnits: [supporter],
    ...progress,
  });

  // Phase 3, Black carrying out that Shoot order.
  const shooting = createGameStateResolvingCommand(shot, board);
  return shooting;
}

/**
 * A shot is measured once the shooter and the target's owner have each
 * committed a card or declined, the target and supporters are named, and its
 * result is not yet written (§4.3.11 steps 2–5, §7.4.5).
 */
describe('getRangedAttackResolutionReadyForAttackCalculation function', () => {
  it('returns the shot with its target and supporters once both have answered', () => {
    const state = shootingCavalry();

    // The target and supporters the shot names, read out of their slots.
    const ready = getRangedAttackResolutionReadyForAttackCalculation(state);
    expect(ready.defendingUnit).toBe(cavalry);
    expect(ready.supportingUnits).toStrictEqual([supporter]);
    expect(ready.rangedAttackState.attackingUnit).toBe(skirmisher);
  });

  it('throws while the shooter has still to commit or decline', () => {
    // The shooter's commitment window is still open.
    const state = shootingCavalry({
      attackingCommitment: { commitmentType: 'pending' },
    });

    // The shooter commits before it aims, so nothing can be measured yet.
    expect(() =>
      getRangedAttackResolutionReadyForAttackCalculation(state),
    ).toThrow('Attacking commitment is still pending');
  });

  it("throws while the target's owner has still to commit or decline", () => {
    // The target is named; its owner has not answered.
    const state = shootingCavalry({
      defendingCommitment: { commitmentType: 'pending' },
    });

    // A Defence card would raise the thresholds this shot is measured against.
    expect(() =>
      getRangedAttackResolutionReadyForAttackCalculation(state),
    ).toThrow('Defending commitment is still pending');
  });

  it('throws once the shot result is written', () => {
    // The shot's result is already recorded: it reached nothing.
    const state = shootingCavalry({
      attackApplyState: createAttackApplyStateWithNothingDue(cavalry),
    });

    // A second measure would replace the result being carried out.
    expect(() =>
      getRangedAttackResolutionReadyForAttackCalculation(state),
    ).toThrow('Attack apply state already exists');
  });

  it('throws when no target is named', () => {
    // Play names the target before the target's owner commits, so this state,
    // with both commitments made and no target, is forged to reach the guard.
    const state = shootingCavalry({
      defendingUnit: 'pending',
      supportingUnits: 'pending',
    });

    // Without a target there are no thresholds to measure against.
    expect(() =>
      getRangedAttackResolutionReadyForAttackCalculation(state),
    ).toThrow('The target of the shot has not been named');
  });

  it('throws when the supporters are not named', () => {
    // Play names the supporters with the target, in one choice, so a named
    // target without them is forged to reach the guard.
    const state = shootingCavalry({ supportingUnits: 'pending' });

    // Each supporter adds to the shot, so it cannot be counted without them.
    expect(() =>
      getRangedAttackResolutionReadyForAttackCalculation(state),
    ).toThrow('The supporters of the shot have not been named');
  });
});
