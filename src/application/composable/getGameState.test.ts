import { createInMemoryGameStorage } from '@application/infra';
import { createTestGame } from '@testing';
import { getGameState } from './getGameState';

const gameId = '11111111-1111-4111-8111-111111111111';

/** What a choice is checked against is the game's state, read out of a loaded game. */
describe('getGameState function', () => {
  it('answers the state of the stored game', async () => {
    // A new mini game, saved.
    const storage = createInMemoryGameStorage();
    const game = createTestGame();
    await storage.saveNewGame(game);

    const state = await getGameState(gameId, 'mini', storage);

    // The state alone, without the players, armies and stream.
    expect(state).toStrictEqual({ data: game.gameState, result: true });
  });

  it('answers the reason a game could not be loaded, unchanged', async () => {
    // Nothing was saved, so there is no game to read a state from.
    const storage = createInMemoryGameStorage();

    const state = await getGameState(gameId, 'mini', storage);

    // The loading failure is the answer.
    expect(state).toStrictEqual({
      errorReason: `Game ${gameId} not found`,
      failure: 'gameNotFound',
      result: false,
    });
  });
});
