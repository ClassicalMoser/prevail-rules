import { createEmptyGameState } from '@factories';
import {
  createAttackApplyStateWithNothingDue,
  createAttackApplyStateWithReverse,
  createGameStateResolvingCommand,
  createGameStateResolvingMelee,
  createMeleeResolutionState,
  createRangedAttackResolutionState,
  createReverseState,
  createTestUnit,
} from '@testing';
import { updateCurrentInitiative } from '@transforms';

import { getReverseState } from './getReverseState';

/**
 * A reverse belongs to the player whose unit is turned about, and the caller
 * knows that player, not whether a shot or a melee turned it.
 */
describe('getReverseState function', () => {
  it('returns the reverse a shot opened on the unit’s owner', () => {
    // A shot turned White's unit about.
    const empty = createEmptyGameState('standard');
    const defender = createTestUnit('white', { attack: 2 });
    const reverse = createReverseState(defender);
    const resolution = createRangedAttackResolutionState(empty, {
      attackApplyState: createAttackApplyStateWithReverse(defender, {
        reverseState: reverse,
      }),
      defendingUnit: defender,
    });
    const state = createGameStateResolvingCommand(resolution);

    expect(getReverseState(state, 'white')).toBe(reverse);
  });

  it('returns the reverse on that player’s side of a melee', () => {
    // Black holds the initiative. Its blow turned White's unit about; White's
    // blow reached nothing.
    const empty = updateCurrentInitiative(
      createEmptyGameState('standard'),
      'black',
    );
    const blackUnit = createTestUnit('black', { attack: 2 });
    const whiteUnit = createTestUnit('white', { attack: 2 });
    const reverse = createReverseState(whiteUnit);
    const melee = createMeleeResolutionState(empty, {
      attackOnFirstPlayerApplyState:
        createAttackApplyStateWithNothingDue(blackUnit),
      attackOnSecondPlayerApplyState: createAttackApplyStateWithReverse(
        whiteUnit,
        { reverseState: reverse },
      ),
    });
    const state = createGameStateResolvingMelee(melee, 'black');

    expect(getReverseState(state, 'white')).toBe(reverse);
  });

  it('throws when the attack applied no reverse to that player', () => {
    // The shot reached nothing, so every outcome on it is bypassed.
    const empty = createEmptyGameState('standard');
    const defender = createTestUnit('white', { attack: 2 });
    const resolution = createRangedAttackResolutionState(empty, {
      attackApplyState: createAttackApplyStateWithNothingDue(defender),
      defendingUnit: defender,
    });
    const state = createGameStateResolvingCommand(resolution);

    expect(() => getReverseState(state, 'white')).toThrow(
      'No reverse is in play for white',
    );
  });

  it('throws when the attack has not opened its apply', () => {
    // The shot is under way but its results are not yet opened.
    const empty = createEmptyGameState('standard');
    const resolution = createRangedAttackResolutionState(empty, {
      attackApplyState: 'pending',
    });
    const state = createGameStateResolvingCommand(resolution);

    expect(() => getReverseState(state, 'white')).toThrow(
      'No attack apply state found in ranged attack resolution',
    );
  });
});
