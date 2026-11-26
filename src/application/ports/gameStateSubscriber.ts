import type { GameModeName } from '@ruleValues';
import type { GameStateChange } from './gameStateChange';

/**
 * Receives updates for one game instance (`gameId` + `gameMode` must match the change).
 */
export interface GameStateSubscriber {
  /** The game it listens to. */
  gameId: string;
  /** The mode that game is played in. */
  gameMode: GameModeName;
  /** Told of each change once it is stored. */
  onGameStateChange: (change: GameStateChange) => void;
  /** Told when its own `onGameStateChange` throws; the change still stands. */
  onError: (error: Error) => void;
}
