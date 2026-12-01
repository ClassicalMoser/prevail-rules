import { createEmptyGameState } from '@factories';
import {
  createAttackApplyStateWithNothingDue,
  createMeleeResolutionState,
  createTestUnit,
} from '@testing';
import { updateCurrentInitiative } from '@transforms';

import { findMeleeAttackApplyState } from './findMeleeAttackApplyState';

/**
 * A melee holds one apply per unit, in the slot named for its owner's place
 * in the round. Asking about a blow not yet measured is an ordinary question,
 * so the answer is `'pending'` and not a fault.
 */
describe('findMeleeAttackApplyState function', () => {
  it('answers the first slot for the player holding the initiative and the second for the other', () => {
    // Black is the first player this round (§4.1.5), so White's unit is in
    // the second slot.
    const state = updateCurrentInitiative(
      createEmptyGameState('standard'),
      'black',
    );
    // Each unit took the other's blow and reached nothing.
    const blackApply = createAttackApplyStateWithNothingDue(
      createTestUnit('black', { attack: 2 }),
    );
    const whiteApply = createAttackApplyStateWithNothingDue(
      createTestUnit('white', { attack: 2 }),
    );
    const melee = createMeleeResolutionState(state, {
      attackOnFirstPlayerApplyState: blackApply,
      attackOnSecondPlayerApplyState: whiteApply,
    });

    // Each side is answered with the apply on its own unit.
    expect(findMeleeAttackApplyState(state, melee, 'black')).toBe(blackApply);
    expect(findMeleeAttackApplyState(state, melee, 'white')).toBe(whiteApply);
  });

  it('answers pending for a unit whose blow is not yet measured', () => {
    // White is the first player, and the melee has been opened but its blows
    // not yet counted.
    const state = updateCurrentInitiative(
      createEmptyGameState('standard'),
      'white',
    );
    const melee = createMeleeResolutionState(state, {
      attackOnFirstPlayerApplyState: 'pending',
      attackOnSecondPlayerApplyState: 'pending',
    });

    // Neither side has an apply yet.
    expect(findMeleeAttackApplyState(state, melee, 'white')).toBe('pending');
    expect(findMeleeAttackApplyState(state, melee, 'black')).toBe('pending');
  });
});
