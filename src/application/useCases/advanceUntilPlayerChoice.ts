import type { GameModeName } from '@ruleValues';
import type { EnginePorts, RunnerResponse } from '@application/ports';
import { getGame } from '@application/composable';
import { advanceEffects } from '@application/process';

/**
 * Runs chained game effects until the next player-facing choice (or failure).
 * Idempotent when a player choice is already expected.
 *
 * @param gameId - The game
 * @param gameMode - The mode it is played in
 * @param ports - The process-level dependency context
 * @returns Success once the game waits on a choice, or the cause and reason it stopped
 */
export async function advanceUntilPlayerChoice(
  gameId: string,
  gameMode: GameModeName,
  ports: EnginePorts,
): Promise<RunnerResponse<void>> {
  // The stored game is read as a legal one, or refused with its cause.
  const game = await getGame(gameId, gameMode, ports.gameStorage);
  if (!game.result) {
    return game;
  }

  // Every effect the game owes is carried out; a game already waiting on a
  // player owes none, and nothing changes.
  const advanced = await advanceEffects(
    gameId,
    gameMode,
    game.data.gameState,
    ports,
  );
  return advanced;
}
