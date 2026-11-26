import type { PlayerChoiceEvent } from '@events';
import type { EnginePorts, RunnerResponse } from '@application/ports';
import { advanceEffects, processPlayerChoice } from '@application/process';
import type { GameModeName } from '@ruleValues';

/**
 * A player's choice, and everything it sets off: the choice is checked and
 * taken, then every effect the game owes after it is carried out, until the
 * game waits on a player again or ends.
 *
 * @param gameId - The game
 * @param gameMode - The mode it is played in
 * @param playerChoice - The choice, as the player sent it
 * @param ports - The process-level dependency context
 * @returns Success once the game waits on a choice again, or the cause and reason it stopped
 */
export async function handlePlayerChoiceSubmission(
  gameId: string,
  gameMode: GameModeName,
  playerChoice: PlayerChoiceEvent,
  ports: EnginePorts,
): Promise<RunnerResponse<void>> {
  // The choice is checked by the rules and taken, or refused with the cause.
  const processResult = await processPlayerChoice(
    gameId,
    gameMode,
    playerChoice,
    ports,
  );
  if (!processResult.result) {
    return processResult;
  }
  // What the choice sets off is the game's to carry out, one effect at a
  // time, until a player owes the next choice.
  const advanceResult = await advanceEffects(
    gameId,
    gameMode,
    processResult.data,
    ports,
  );
  if (!advanceResult.result) {
    return advanceResult;
  }
  // The choice is taken and the game waits on a player again.
  const handled: RunnerResponse<void> = { data: undefined, result: true };
  return handled;
}
