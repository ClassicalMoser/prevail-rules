import type { GameModeName } from '@ruleValues';
import type { Game } from '@game';
import type { RunnerResponse } from '@application/ports';
import { legalGameSchema } from '@legality';
import { z } from 'zod';

/**
 * **Boundary:** reads data as a {@link Game}: the shape, the game rules, and
 * the mode the caller expects. A game that fails any of them is refused with
 * the reason, not thrown. Used for a game coming out of storage and for a
 * game about to go into it, so the two cannot disagree about what is legal.
 *
 * @param gameMode - The mode the caller expects the game to be in
 * @param data - The game, untrusted
 * @returns The game, or the reason it is not a legal game of that mode
 */
export function parseLegalGameForMode(
  gameMode: GameModeName,
  data: unknown,
): RunnerResponse<Game> {
  const parsed = legalGameSchema.safeParse(data);
  if (!parsed.success) {
    const illegal: RunnerResponse<Game> = {
      errorReason: `Not a legal game: ${z.prettifyError(parsed.error)}`,
      failure: 'illegalGame',
      result: false,
    };
    return illegal;
  }
  if (parsed.data.gameMode !== gameMode) {
    const otherMode: RunnerResponse<Game> = {
      errorReason: `Game mode mismatch: expected ${gameMode}, got ${parsed.data.gameMode}`,
      failure: 'gameModeMismatch',
      result: false,
    };
    return otherMode;
  }
  const legal: RunnerResponse<Game> = { data: parsed.data, result: true };
  return legal;
}
