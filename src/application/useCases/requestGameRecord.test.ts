import { blackMiniStarterArmy } from '@sampleValues';
import type { EnginePorts } from '@application/ports';
import { mathRandom } from '@application/infra';
import { createTestGame } from '@testing';

import { requestGameRecord } from './requestGameRecord';

// Stored games are read as legal games, so every id is a UUID.
const gameId = '11111111-1111-4111-8111-111111111111';

// Storage that answers with whatever `getGame` resolves to.
function createPorts(
  getGameImpl: EnginePorts['gameStorage']['getGame'],
): EnginePorts {
  return {
    gameStateSubscribers: [],
    random: mathRandom,
    gameStorage: {
      getGame: getGameImpl,
      recordEvent: vi.fn(),
      saveNewGame: vi.fn(),
    },
  };
}

describe('requestGameRecord function', () => {
  it('sends a seat the game in its own view, the other hand face down', async () => {
    // Storage holds a game that has just been dealt.
    const ports = createPorts(
      vi
        .fn()
        .mockResolvedValue({ data: createTestGame(), result: true as const }),
    );

    // White's seat asks for the game, as on joining or reloading.
    const result = await requestGameRecord(gameId, 'mini', 'whiteSeen', ports);

    // The game is found and sent.
    expect(result.result).toBe(true);
    if (!result.result) {
      throw new Error('expected success');
    }
    // It is white's view of the game.
    expect(result.data.visibility).toBe('whiteSeen');
    // Black's hand was face down from the start (§1.4)…
    expect(result.data.openingState.cardState.black.inHand).toStrictEqual(
      blackMiniStarterArmy.commandCards.map(() => 'hidden'),
    );
    // …and still is now.
    expect(result.data.gameState.cardState.black.inHand).toStrictEqual(
      blackMiniStarterArmy.commandCards.map(() => 'hidden'),
    );
  });

  it('refuses a game storage does not hold, naming it', async () => {
    // Storage answers, and holds no game under this id.
    const ports = createPorts(
      vi.fn().mockResolvedValue({ data: undefined, result: true }),
    );

    // The request is refused with the reason, and nothing is projected.
    await expect(
      requestGameRecord(gameId, 'mini', 'spectator', ports),
    ).resolves.toStrictEqual({
      errorReason: `Game ${gameId} not found`,
      failure: 'gameNotFound',
      result: false,
    });
  });
});
