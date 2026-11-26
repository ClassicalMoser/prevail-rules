import { createInMemoryGameStorage } from '@application/infra';
import { createTestGame } from '@testing';
import { getGame } from './getGame';

const gameId = '11111111-1111-4111-8111-111111111111';

/**
 * Everything downstream trusts a loaded game to be a legal game of the mode
 * asked for, so loading is where a missing, failed, illegal or misnamed game
 * is turned away.
 */
describe('getGame function', () => {
  it('answers the stored game when it is a legal game of the mode asked for', async () => {
    // A new mini game, saved.
    const storage = createInMemoryGameStorage();
    const game = createTestGame();
    await storage.saveNewGame(game);

    const loaded = await getGame(gameId, 'mini', storage);

    // The game comes back whole.
    expect(loaded).toStrictEqual({ data: game, result: true });
  });

  it('answers gameNotFound when storage holds no game under the id', async () => {
    // Nothing was saved, so storage answers with no game.
    const storage = createInMemoryGameStorage();

    const loaded = await getGame(gameId, 'mini', storage);

    // The id is reported unknown.
    expect(loaded).toStrictEqual({
      errorReason: `Game ${gameId} not found`,
      failure: 'gameNotFound',
      result: false,
    });
  });

  it('answers gameNotFound when storage gives no answer at all', async () => {
    // A port may hand back nothing for an id it has never seen.
    const storage = {
      ...createInMemoryGameStorage(),
      getGame: vi.fn(),
    };

    const loaded = await getGame(gameId, 'mini', storage);

    // Silence is read as the same absence.
    expect(loaded).toStrictEqual({
      errorReason: `Game ${gameId} not found`,
      failure: 'gameNotFound',
      result: false,
    });
  });

  it('answers a storage failure, in the storage’s own words, when storage cannot read', async () => {
    // The storage itself is down.
    const storage = {
      ...createInMemoryGameStorage(),
      getGame: async () => ({
        errorReason: 'connection lost',
        result: false as const,
      }),
    };

    const loaded = await getGame(gameId, 'mini', storage);

    // That is a fault of the storage, not an absent game.
    expect(loaded).toStrictEqual({
      errorReason: 'connection lost',
      failure: 'storage',
      result: false,
    });
  });

  it('answers illegalGame when what storage holds is not a legal game', async () => {
    // Storage answers with something that is not a game at all.
    const storage = {
      ...createInMemoryGameStorage(),
      getGame: async () => ({ data: { id: gameId }, result: true as const }),
    };

    const loaded = await getGame(gameId, 'mini', storage);

    // The game is refused rather than trusted.
    expect(loaded).toMatchObject({ failure: 'illegalGame', result: false });
  });

  it('answers gameModeMismatch when the game is played in another mode than the one asked for', async () => {
    // A legal mini game, saved.
    const storage = createInMemoryGameStorage();
    await storage.saveNewGame(createTestGame());

    // The caller names standard, which is its mistake, not the game's.
    const loaded = await getGame(gameId, 'standard', storage);

    expect(loaded).toStrictEqual({
      errorReason: 'Game mode mismatch: expected standard, got mini',
      failure: 'gameModeMismatch',
      result: false,
    });
  });
});
