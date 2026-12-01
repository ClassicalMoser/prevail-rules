import { createEmptyGameState } from '@factories';
import {
  createAttackApplyStateWithRetreat,
  createIssueCommandsPhaseState,
  createPlayCardsPhaseState,
  createRangedAttackResolutionState,
  createRetreatState,
  createUnitWithPlacement,
  legalRetreatsOf,
} from '@testing';
import { updatePhaseState } from '@transforms';

import { getRetreatLocation } from './getRetreatLocation';

/**
 * The retreat a player is making with the parent holding it, for the step
 * that finishes it: the parent says whether a front engagement closes too.
 */
describe('getRetreatLocation function', () => {
  it('is the retreat that player is making, with the ranged attack holding it', () => {
    // A shot drove White's unit back.
    const empty = createEmptyGameState('standard');
    const defender = createUnitWithPlacement({ playerSide: 'white' });
    const retreat = createRetreatState(
      defender.unit,
      legalRetreatsOf(defender),
    );
    const resolution = createRangedAttackResolutionState(empty, {
      attackApplyState: createAttackApplyStateWithRetreat(
        defender.unit,
        legalRetreatsOf(defender),
        {
          retreatState: retreat,
        },
      ),
      defendingUnit: defender.unit,
    });
    const state = updatePhaseState(
      empty,
      createIssueCommandsPhaseState({
        currentCommandResolutionState: resolution,
      }),
    );

    // White's retreat is found, and it was the shot that holds it.
    expect(getRetreatLocation(state, 'white')).toStrictEqual({
      retreatState: retreat,
      source: 'rangedAttack',
    });
  });

  it('throws when that player is not retreating', () => {
    const empty = createEmptyGameState('standard');
    // Finishing a retreat runs after it was opened, so a caller reaching here
    // without one is out of sequence.
    const state = updatePhaseState(empty, createPlayCardsPhaseState());

    expect(() => getRetreatLocation(state, 'white')).toThrow(
      'No retreat is in play for white',
    );
  });
});
