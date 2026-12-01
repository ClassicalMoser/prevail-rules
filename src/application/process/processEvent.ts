import type { AuthoritativeGameState } from '@game';
import type { EnginePorts, RunnerResponse } from '@application/ports';
import { applyEvent } from '@transforms';
import { recordEvent } from '@application/composable';
import type { GameEffectEvent, PlayerChoiceEvent } from '@events';
import type { GameModeName } from '@ruleValues';

/**
 * Carries out one event the game has taken, whether a player chose it or the
 * game owed it: applies it, records it in the game's stream with the state
 * it led to, and tells the game's subscribers.
 *
 * @param gameId - The game
 * @param gameMode - The mode it is played in, for its subscribers
 * @param event - The event: an effect a procedure built, or a choice already validated
 * @param gameState - The state the event is applied to
 * @param ports - The process-level dependency context
 * @returns The state the event led to, or the storage's reason it was not recorded
 * @throws When the event cannot be applied to the state; nothing is recorded
 */
export async function processEvent(
  gameId: string,
  gameMode: GameModeName,
  event: GameEffectEvent | PlayerChoiceEvent,
  gameState: AuthoritativeGameState,
  ports: EnginePorts,
): Promise<RunnerResponse<AuthoritativeGameState>> {
  // The event is applied first: the stream is the game's history, so it
  // records only events the game has actually taken. An event that cannot be
  // applied throws here and leaves the stream as it was.
  const newGameState = applyEvent(event, gameState);

  // The event joins the game's stream with the state it led to, together, and
  // the game's subscribers are told.
  const recorded = await recordEvent(
    gameId,
    gameMode,
    event,
    newGameState,
    ports.gameStorage,
    ports.gameStateSubscribers,
  );
  // The storage would not take it, so the game has not taken it.
  if (!recorded.result) {
    return recorded;
  }

  // If everything succeeded, return the new game state
  const processed: RunnerResponse<AuthoritativeGameState> = {
    data: newGameState,
    result: true,
  };
  return processed;
}
