import { createEmptyGameState } from '@factories';
import {
  createAttackApplyStateWithNothingDue,
  createMeleeResolutionState,
  createTestUnit,
} from '@testing';

import { areBothMeleeAppliesWritten } from './areBothMeleeAppliesWritten';

/**
 * Both units' blows are measured together (§7.2.1), so a melee is either still
 * to be fought or has an apply for each unit.
 */
describe('areBothMeleeAppliesWritten function', () => {
  const state = createEmptyGameState('standard');
  const blackApply = createAttackApplyStateWithNothingDue(
    createTestUnit('black', { attack: 2 }),
  );
  const whiteApply = createAttackApplyStateWithNothingDue(
    createTestUnit('white', { attack: 2 }),
  );

  it('is true once each unit has an apply', () => {
    const melee = createMeleeResolutionState(state, {
      attackOnFirstPlayerApplyState: blackApply,
      attackOnSecondPlayerApplyState: whiteApply,
    });

    expect(areBothMeleeAppliesWritten(melee)).toBe(true);
  });

  it('is false before the melee is fought', () => {
    // The commitments are made but the blows are not yet counted.
    const melee = createMeleeResolutionState(state, {
      attackOnFirstPlayerApplyState: 'pending',
      attackOnSecondPlayerApplyState: 'pending',
    });

    expect(areBothMeleeAppliesWritten(melee)).toBe(false);
  });

  it('is false when only the first player’s unit has an apply', () => {
    const melee = createMeleeResolutionState(state, {
      attackOnFirstPlayerApplyState: blackApply,
      attackOnSecondPlayerApplyState: 'pending',
    });

    expect(areBothMeleeAppliesWritten(melee)).toBe(false);
  });

  it('is false when only the second player’s unit has an apply', () => {
    const melee = createMeleeResolutionState(state, {
      attackOnFirstPlayerApplyState: 'pending',
      attackOnSecondPlayerApplyState: whiteApply,
    });

    expect(areBothMeleeAppliesWritten(melee)).toBe(false);
  });
});
