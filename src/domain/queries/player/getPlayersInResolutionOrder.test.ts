import { createEmptyGameState } from '@factories';
import { updateCurrentInitiative } from '@transforms';

import { getPlayersInResolutionOrder } from './getPlayersInResolutionOrder';

/**
 * Both units are struck at once, but the first player's attack takes effect
 * first, so the second player's unit suffers first (§7.5.6).
 */
describe('getPlayersInResolutionOrder function', () => {
  it('puts black first and white second when white holds the initiative', () => {
    // White is the first player this round (§4.1.5).
    const state = updateCurrentInitiative(
      createEmptyGameState('standard'),
      'white',
    );

    // White's attack takes effect first, so black's unit suffers first.
    expect(getPlayersInResolutionOrder(state)).toStrictEqual([
      'black',
      'white',
    ]);
  });

  it('puts white first and black second when black holds the initiative', () => {
    // Black has taken the initiative this round (§4.1.3).
    const state = updateCurrentInitiative(
      createEmptyGameState('standard'),
      'black',
    );

    // Black's attack takes effect first, so white's unit suffers first.
    expect(getPlayersInResolutionOrder(state)).toStrictEqual([
      'white',
      'black',
    ]);
  });
});
