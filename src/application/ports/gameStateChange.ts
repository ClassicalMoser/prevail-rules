import type { GameModeName } from '@ruleValues';
import type { GameState } from '@game';

/**
 * Payload after a successful persisted game-state update.
 * `gameState` is wide at the type level so ports and subscribers stay non-generic;
 * narrow after load if needed (`getGame` in `@application/composable` reads a
 * stored game as a legal one, through `parseLegalGameForMode`).
 */
export interface GameStateChange {
  /** The game that changed. */
  gameId: string;
  /** The mode it is played in; a subscriber listens to one game in one mode. */
  gameMode: GameModeName;
  /** The state the game now holds, already stored. */
  gameState: GameState;
}
