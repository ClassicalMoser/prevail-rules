import {
  createCardState,
  createEmptyGameState,
  createOwnedCardState,
} from '@factories';
import { tempCommandCards } from '@sampleValues';
import { updateCardState } from '@testing';
import { projectGameStateForVisibility } from '@transforms';

import { getPlayedCards } from './getPlayedCards';

/**
 * A rally burns a card from the played pile (§10.3.2). Played cards are face
 * up, so every view can read either player's pile.
 */
describe('getPlayedCards function', () => {
  // White has played two cards in earlier rounds; Black has played none.
  const first = tempCommandCards[0];
  const second = tempCommandCards[1];
  const state = updateCardState(
    createEmptyGameState('standard'),
    createCardState({
      black: createOwnedCardState({}),
      white: createOwnedCardState({ played: [first, second] }),
    }),
  );

  it('reads the cards a player has played', () => {
    expect(getPlayedCards(state.cardState, 'white')).toStrictEqual([
      first,
      second,
    ]);
  });

  it('is empty for a player who has played nothing', () => {
    expect(getPlayedCards(state.cardState, 'black')).toStrictEqual([]);
  });

  it('reads the same pile where the opponent hand is hidden', () => {
    // Black's seat cannot see White's hand, but White's played cards are
    // face up.
    const blackSeen = projectGameStateForVisibility(state, 'blackSeen');

    expect(getPlayedCards(blackSeen.cardState, 'white')).toStrictEqual([
      first,
      second,
    ]);
  });
});
