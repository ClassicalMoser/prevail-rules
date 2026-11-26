import type { GameStateChange, GameStateSubscriber } from '@application/ports';
import { createTestGame } from '@testing';
import { notifySubscribers } from './notifySubscribers';

const gameId = '11111111-1111-4111-8111-111111111111';

/** A change to this mini game, as recording an event announces it. */
const change: GameStateChange = {
  gameId,
  gameMode: 'mini',
  gameState: createTestGame().gameState,
};

/** A subscriber to the given game that is told of changes and of its own failures. */
function subscriberTo(
  game: { gameId: string; gameMode: 'mini' | 'standard' },
  onGameStateChange: GameStateSubscriber['onGameStateChange'] = vi.fn(),
): GameStateSubscriber {
  const subscriber: GameStateSubscriber = {
    ...game,
    onError: vi.fn(),
    onGameStateChange,
  };
  return subscriber;
}

/**
 * A change to a game is announced to whoever follows that game, and nobody
 * else. A subscriber that fails does not stop the others hearing of it.
 */
describe('notifySubscribers function', () => {
  it('tells a subscriber to the game of the change', () => {
    const subscriber = subscriberTo({ gameId, gameMode: 'mini' });

    notifySubscribers(change, [subscriber]);

    // It is handed the change itself.
    expect(subscriber.onGameStateChange).toHaveBeenCalledExactlyOnceWith(
      change,
    );
  });

  it('does not tell a subscriber to another game', () => {
    // This subscriber follows a different game.
    const subscriber = subscriberTo({
      gameId: '44444444-4444-4444-8444-444444444444',
      gameMode: 'mini',
    });

    notifySubscribers(change, [subscriber]);

    expect(subscriber.onGameStateChange).not.toHaveBeenCalled();
  });

  it('does not tell a subscriber to the same id in another mode', () => {
    // The id matches, but the game it follows is played in standard.
    const subscriber = subscriberTo({ gameId, gameMode: 'standard' });

    notifySubscribers(change, [subscriber]);

    expect(subscriber.onGameStateChange).not.toHaveBeenCalled();
  });

  it('tells a failing subscriber of its own failure, and goes on to the next', () => {
    // The first subscriber throws; the second only listens.
    const boom = new Error('socket closed');
    const failing = subscriberTo({ gameId, gameMode: 'mini' }, () => {
      throw boom;
    });
    const listening = subscriberTo({ gameId, gameMode: 'mini' });

    notifySubscribers(change, [failing, listening]);

    // The failure goes to the one that failed, and the other still hears.
    expect(failing.onError).toHaveBeenCalledExactlyOnceWith(boom);
    expect(listening.onGameStateChange).toHaveBeenCalledExactlyOnceWith(change);
  });

  it('reports a subscriber that throws something other than an Error as an Error', () => {
    // A callback may throw any value, a bare string among them.
    const failing = subscriberTo({ gameId, gameMode: 'mini' }, () => {
      // oxlint-disable-next-line no-throw-literal -- the case is a subscriber that throws a non-Error
      throw 'socket closed';
    });

    notifySubscribers(change, [failing]);

    // `onError` is always handed an Error, whose message is what was thrown.
    expect(failing.onError).toHaveBeenCalledExactlyOnceWith(
      new Error('socket closed'),
    );
  });

  it('leaves an `onError` that itself throws to throw', () => {
    // A subscriber that fails, and cannot even be told so.
    const failing: GameStateSubscriber = {
      gameId,
      gameMode: 'mini',
      onError: () => {
        throw new Error('error handler failed');
      },
      onGameStateChange: () => {
        throw new Error('socket closed');
      },
    };

    // Nothing further can be done for it, so the caller sees the failure.
    expect(() => {
      notifySubscribers(change, [failing]);
    }).toThrow('error handler failed');
  });
});
