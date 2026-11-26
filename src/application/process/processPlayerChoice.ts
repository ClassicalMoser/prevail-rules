import type { GameModeName } from '@ruleValues';
import type { ValidationResult } from '@utils';
import type { PlayerChoiceEvent } from '@events';
import type { AuthoritativeGameState } from '@game';
import type { EnginePorts, RunnerResponse } from '@application/ports';
import { validatePlayerChoice } from '@validation';
import { getGameState } from '@application/composable';
import { processEvent } from './processEvent';

/**
 * Takes a player's choice: loads the game, has the rules check the choice,
 * and carries it out if they accept it. The effects it leads to are not run
 * here; `handlePlayerChoiceSubmission` runs them after.
 *
 * @param gameId - The game
 * @param gameMode - The mode it is played in
 * @param playerChoice - The choice, as the player sent it
 * @param ports - The process-level dependency context
 * @returns The state the choice led to, or the cause and reason it was not taken
 */
export async function processPlayerChoice(
  gameId: string,
  gameMode: GameModeName,
  playerChoice: PlayerChoiceEvent,
  ports: EnginePorts,
): Promise<RunnerResponse<AuthoritativeGameState>> {
  // The game is loaded as a legal one; a missing or illegal game is refused
  // with its cause before the choice is looked at.
  const loaded = await getGameState(gameId, gameMode, ports.gameStorage);
  if (!loaded.result) {
    return loaded;
  }
  const gameState = loaded.data;

  // The choice must be the one the game owes, from the player it owes it
  // from, well formed and legal.
  const validation: ValidationResult = validatePlayerChoice(
    playerChoice,
    gameState,
  );
  // The rules refused the choice: not the one owed, not well formed, or not
  // legal. The validator's reason says which.
  if (!validation.result) {
    const refused: RunnerResponse<AuthoritativeGameState> = {
      errorReason: validation.errorReason,
      failure: 'choiceRefused',
      result: false,
    };
    return refused;
  }

  // Accepted: the choice is applied and recorded.
  const processed = await processEvent(
    gameId,
    gameMode,
    playerChoice,
    gameState,
    ports,
  );
  return processed;
}
