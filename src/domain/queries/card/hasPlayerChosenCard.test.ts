import {
  createCardState,
  createEmptyGameState,
  createOwnedCardState,
} from '@factories';
import { createTestCard, updateCardState } from '@testing';
import { projectGameStateForVisibility } from '@transforms';

import { hasPlayerChosenCard } from './hasPlayerChosenCard';

/**
 * Each player chooses a card face down, and it waits there until both have
 * chosen (§4.1.1).
 */
describe('hasPlayerChosenCard function', () => {
  // Black has laid a card face down; White has not.
  const card = createTestCard();
  const state = updateCardState(
    createEmptyGameState('standard'),
    createCardState({
      black: createOwnedCardState({ awaitingPlay: card }),
      white: createOwnedCardState({}),
    }),
  );

  it('is true for a player with a card waiting face down', () => {
    expect(hasPlayerChosenCard(state.cardState, 'black')).toBe(true);
  });

  it('is false for a player who has not chosen', () => {
    expect(hasPlayerChosenCard(state.cardState, 'white')).toBe(false);
  });

  it('is true for a hidden hand with a card waiting, though the card cannot be read', () => {
    // White's seat cannot read Black's hand or chosen card, but can see that
    // one waits.
    const whiteSeen = projectGameStateForVisibility(state, 'whiteSeen');

    expect(hasPlayerChosenCard(whiteSeen.cardState, 'black')).toBe(true);
    expect(hasPlayerChosenCard(whiteSeen.cardState, 'white')).toBe(false);
  });
});
