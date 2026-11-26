import type { GameModeName } from '@ruleValues';
import type { GameState } from '@game';

/**
 * Payload after a successful persisted game-state update.
 * `gameState` is wide at the type level so ports and subscribers stay non-generic;
 * narrow after load (e.g. with `parseStoredGameState`) if needed.
 *
 * TODO(misleading): there is no `parseStoredGameState`; a stored game is read
 * as a legal one by `getGame` in `@application/composable`, through
 * `parseLegalGameForMode`. Settle by naming those.
 */
export interface GameStateChange {
  /** The game that changed. */
  gameId: string;
  /** The mode it is played in; a subscriber listens to one game in one mode. */
  gameMode: GameModeName;
  /** The state the game now holds, already stored. */
  gameState: GameState;
}
