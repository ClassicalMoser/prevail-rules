import type { GameEffectEvent } from '@events';
import type { AuthoritativeGameState } from '@game';
import type { EnginePorts, RunnerResponse } from '@application/ports';
import { generateEventFromProcedure } from '@procedures';
import { findExpectedEvent } from '@expected';
import { processEvent } from './processEvent';
import type { GameModeName } from '@ruleValues';

/**
 * Advances the game state up to the next player choice.
 * Procedures need full card info, so the state must be authoritative.
 *
 * A game that has already finished owes nothing, so there is nothing to
 * advance: that is answered as a refusal, not thrown. A game that finishes
 * while advancing is a success; the loop stops because nothing more is owed.
 *
 * @param gameId - The ID of the game to advance.
 * @param gameMode - The game mode.
 * @param gameState - The current authoritative game state.
 * @param ports - The process-level dependency context.
 * @returns The result of the operation.
 */
export async function advanceEffects(
  gameId: string,
  gameMode: GameModeName,
  gameState: AuthoritativeGameState,
  ports: EnginePorts,
): Promise<RunnerResponse<void>> {
  // What the game owes next: a player's choice, an effect of its own, or
  // nothing at all once it is over.
  let currentGameState = gameState;
  let expectedEvent = findExpectedEvent(gameState);
  if (expectedEvent === undefined) {
    const alreadyOver: RunnerResponse<void> = {
      errorReason: 'The game is already over',
      failure: 'gameOver',
      result: false,
    };
    return alreadyOver;
  }
  // While the game owes an effect of its own, its procedure builds the event,
  // drawing from the ports' random source where the rules draw.
  while (expectedEvent?.actionType === 'gameEffect') {
    const event: GameEffectEvent = generateEventFromProcedure(
      currentGameState,
      expectedEvent.effectType,
      ports.random,
    );
    const processResult = await processEvent(
      gameId,
      gameMode,
      event,
      currentGameState,
      ports,
    );
    // The storage would not take the effect, so the game stops where it was.
    if (!processResult.result) {
      return processResult;
    }
    currentGameState = processResult.data;
    // A game that has just ended owes nothing more, and the loop stops.
    expectedEvent = findExpectedEvent(currentGameState);
  }
  // The game waits on a player's choice, or has ended.
  const advanced: RunnerResponse<void> = { data: undefined, result: true };
  return advanced;
}
