import type { GameModeName } from '@ruleValues';
import type { Game } from '@game';
import type {
  EnginePorts,
  GameStateChange,
  NewGame,
  PortResponse,
  RunnerResponse,
} from '@application/ports';
import { createInitialGameState } from '@factories';
import { notifySubscribers } from '@application/composable';
import { parseLegalGameForMode, storageFailure } from '@application/utils';

/**
 * Starts a game in `gameMode` for the players and armies given: the mode's
 * board, empty; each army's units in reserve and its command cards in hand; and
 * round 0, setup, waiting for the side with the initiative to deploy (§3.5).
 * The game must be a legal one — armies that keep the army rules and the
 * mode's limits — and is refused with the reason if it is not, before anything
 * is saved. It starts with an empty stream, to which setup's events are
 * recorded as every round's are.
 *
 * @param gameMode - The mode to play
 * @param newGame - The game's id, its two players and their armies
 * @param ports - The process-level dependency context
 * @returns Success once the game is saved, or the reason it was not; a subscriber that fails is told through its `onError`
 */
export const startNewGame = async (
  gameMode: GameModeName,
  newGame: NewGame,
  ports: EnginePorts,
): Promise<RunnerResponse<void>> => {
  // The mode catalog says which board it is played on; the game is then
  // checked against the same catalog by `parseLegalGameForMode`. Both armies
  // start in reserve, to be placed in round 0.
  const gameState = createInitialGameState({
    blackArmy: newGame.blackArmy,
    gameMode,
    whiteArmy: newGame.whiteArmy,
  });

  // Nothing has happened yet, so the game's stream is empty.
  const candidate: Game = { ...newGame, events: [], gameMode, gameState };

  // The game must be a legal one of this mode, checked as a stored game is
  // checked when it is loaded; one that is not is refused before anything
  // is saved.
  const legal = parseLegalGameForMode(gameMode, candidate);
  if (!legal.result) {
    return legal;
  }
  const game = legal.data;

  // The game is stored as it starts.
  const saveResult: PortResponse<void> =
    await ports.gameStorage.saveNewGame(game);

  // The storage would not keep the game, so it has not started.
  if (!saveResult.result) {
    const refused = storageFailure(saveResult);
    return refused;
  }

  const change: GameStateChange = {
    gameId: game.id,
    gameMode,
    gameState: game.gameState,
  };
  // The game is saved, so it has started. Its subscribers are told now, and
  // none of them can undo that.
  notifySubscribers(change, ports.gameStateSubscribers);

  // The game has started.
  const started: RunnerResponse<void> = { data: undefined, result: true };
  return started;
};
