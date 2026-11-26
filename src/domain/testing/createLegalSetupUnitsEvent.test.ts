import { createInitialGameState } from '@factories';
import { blackMiniStarterArmy, whiteMiniStarterArmy } from '@sampleValues';
import { updatePhaseState } from '@transforms';
import { validatePlayerChoice } from '@validation';
import { createPlayCardsPhaseState } from './phaseStateHelpers';
import { createLegalSetupUnitsEvent } from './createLegalSetupUnitsEvent';

/** A fresh mini game, both armies in reserve and setup's first choice owed. */
const dealt = createInitialGameState({
  blackArmy: blackMiniStarterArmy,
  gameMode: 'mini',
  whiteArmy: whiteMiniStarterArmy,
});

/** A deployment the rules accept, built from what they offer. */
describe('createLegalSetupUnitsEvent function', () => {
  it('builds a deployment the rules accept', () => {
    const deployment = createLegalSetupUnitsEvent(dealt);

    expect(validatePlayerChoice(deployment, dealt)).toStrictEqual({
      result: true,
    });
  });

  it('places every unit the player holds in reserve, each on its own space', () => {
    const deployment = createLegalSetupUnitsEvent(dealt);
    const spaces = deployment.unitPlacements.map(
      ({ placement }) => placement.coordinate,
    );

    // The mini army fields five units, and no two share a space.
    expect(spaces).toHaveLength(5);
    expect(new Set(spaces).size).toBe(5);
  });

  it('throws for a game that owes no deployment', () => {
    // The game is past setup: Phase 1 owes a card choice instead.
    const playing = updatePhaseState(dealt, createPlayCardsPhaseState());

    expect(() => createLegalSetupUnitsEvent(playing)).toThrow(
      'the game does not owe a deployment',
    );
  });
});
