import type { GameStateSubscriber } from '@application/ports';
import { createTestGame } from '@testing';
import { createInMemoryEnginePorts } from './createInMemoryEnginePorts';
import { mathRandom } from './mathRandom';

/** The default ports a game runs on in one process, with nothing to configure. */
describe('createInMemoryEnginePorts function', () => {
  it('starts with no subscribers and the live-play random source', () => {
    const ports = createInMemoryEnginePorts();

    // Nobody follows any game yet, and effects draw from live play's source.
    expect(ports.gameStateSubscribers).toStrictEqual([]);
    expect(ports.random).toBe(mathRandom);
  });

  it('uses the subscribers and random source it is given', () => {
    // A subscriber, and a source that always draws the same number.
    const subscriber: GameStateSubscriber = {
      gameId: '11111111-1111-4111-8111-111111111111',
      gameMode: 'mini',
      onError: vi.fn(),
      onGameStateChange: vi.fn(),
    };
    const random = { nextFloat: () => 0.5 };

    const ports = createInMemoryEnginePorts({
      gameStateSubscribers: [subscriber],
      random,
    });

    // A spec can seed what the game draws and watch what it announces.
    expect(ports.gameStateSubscribers).toStrictEqual([subscriber]);
    expect(ports.random.nextFloat()).toBe(0.5);
  });

  it('gives each call its own empty storage', async () => {
    // One set of ports holds a game.
    const first = createInMemoryEnginePorts();
    await first.gameStorage.saveNewGame(createTestGame());

    // A second set of ports is made afterwards.
    const second = createInMemoryEnginePorts();

    // The game is not there: two games in one process do not share a store.
    await expect(
      second.gameStorage.getGame(
        '11111111-1111-4111-8111-111111111111',
        'mini',
      ),
    ).resolves.toStrictEqual({ data: undefined, result: true });
  });
});
