import type { RandomSource } from '@utils';
import type { GameStateSubscriber } from './gameStateSubscriber';
import type { GameStorage } from './gameStorage';

/** All outbound ports required by the application layer. */
export interface EnginePorts {
  /** Where every game is kept, with its stream of events. */
  gameStorage: GameStorage;
  /** Everyone to tell of a stored change, each listening to one game. */
  gameStateSubscribers: GameStateSubscriber[];
  /**
   * TODO(misleading): the game has no dice, so no procedure rolls; the rally
   * burn draws a card at random from the played pile (§10.3.2). Settle by
   * saying "draw".
   *
   * The draw for procedures that roll (currently the rally burn).
   * Live play passes `mathRandom` from `@application/infra`; a recorded flow
   * passes a fixed source so the same transcript produces the same game.
   */
  random: RandomSource;
}
