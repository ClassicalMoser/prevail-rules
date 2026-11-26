import type { GameModeName } from '@ruleValues';
import type { Event } from '@events';
import type { AuthoritativeGameState, Game } from '@game';
import { createInitialGameState } from '@factories';
import { blackMiniStarterArmy, whiteMiniStarterArmy } from '@sampleValues';

/**
 * A game as the server stores it, between two fixed players with the mini
 * starter armies. For a spec about storing, loading or running a game, where
 * the game's own state is whatever the spec hands it and who plays does not
 * matter.
 *
 * The ids are UUIDs, because a stored game is read as a legal game and a legal
 * game's ids are UUIDs. The mini armies fit the `mini` mode, which is the
 * default; in another mode they are a stand-in, and the game loads only where
 * nothing checks its armies against the mode.
 *
 * @param options - What the spec chose: `gameMode` (default `mini`), `gameState` (default a fresh deal of both armies for that mode), `id` (default a fixed UUID), and the `events` already in the game's stream (default none)
 * @returns The stored game
 */
export function createTestGame(
  options: {
    events?: readonly Event[];
    gameMode?: GameModeName;
    gameState?: AuthoritativeGameState;
    id?: string;
  } = {},
): Game {
  // The mode sets the board and the army limits. Mini is the smallest game
  // the rules allow, so it is the cheapest one to start from.
  const gameMode = options.gameMode ?? 'mini';

  // Both armies sit in reserve, hands dealt, as a game that has just started
  // would; a spec that wants a game further along hands its own state in.
  const gameState =
    options.gameState ??
    createInitialGameState({
      blackArmy: blackMiniStarterArmy,
      gameMode,
      whiteArmy: whiteMiniStarterArmy,
    });

  // The players are fixed: no spec about running a game turns on who they
  // are, and fixed ids keep a failure's message the same from run to run.
  const game: Game = {
    blackArmy: blackMiniStarterArmy,
    blackPlayer: '22222222-2222-4222-8222-222222222222',
    events: options.events ?? [],
    gameMode,
    gameState,
    id: options.id ?? '11111111-1111-4111-8111-111111111111',
    whiteArmy: whiteMiniStarterArmy,
    whitePlayer: '33333333-3333-4333-8333-333333333333',
  };

  // The game, as storage would hold it.
  return game;
}
