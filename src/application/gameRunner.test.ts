import { createInMemoryEnginePorts } from './infra';
import { createLegalSetupUnitsEvent, createTestGame } from '@testing';
import { createGameRunner } from './gameRunner';

const gameId = '11111111-1111-4111-8111-111111111111';

/**
 * The runner is what a server or a bot harness holds to run games: each thing
 * a player or a viewer can ask of a game is one call, on ports it was given.
 */
describe('createGameRunner function', () => {
  it('starts a game that is then stored, in the mode asked', async () => {
    // A runner on fresh ports, and a new mini game to start.
    const ports = createInMemoryEnginePorts();
    const runner = createGameRunner(ports);

    const started = await runner.startNewGame('mini', createTestGame());
    expect(started).toStrictEqual({ data: undefined, result: true });

    // The game is in the ports' storage, with nothing yet in its stream.
    await expect(
      ports.gameStorage.getGame(gameId, 'mini'),
    ).resolves.toMatchObject({
      data: { events: [], gameMode: 'mini', id: gameId },
      result: true,
    });
  });

  it('takes a player’s legal choice into the game it names', async () => {
    // A started game, in which White owes its deployment.
    const ports = createInMemoryEnginePorts();
    const runner = createGameRunner(ports);
    const game = createTestGame();
    await runner.startNewGame('mini', game);
    const deployment = createLegalSetupUnitsEvent(game.gameState);

    const submitted = await runner.handlePlayerChoiceSubmission(
      gameId,
      'mini',
      deployment,
    );
    expect(submitted).toStrictEqual({ data: undefined, result: true });

    // The deployment is in the stored game's stream.
    await expect(
      ports.gameStorage.getGame(gameId, 'mini'),
    ).resolves.toMatchObject({ data: { events: [deployment] }, result: true });
  });

  it('moves on the game it names, and reports an unknown one', async () => {
    // No game was started on these ports.
    const runner = createGameRunner(createInMemoryEnginePorts());

    const advanced = await runner.advanceUntilPlayerChoice(gameId, 'mini');

    // The id the caller named is the one looked up.
    expect(advanced).toStrictEqual({
      errorReason: `Game ${gameId} not found`,
      failure: 'gameNotFound',
      result: false,
    });
  });

  it('sends a viewer the game’s state in that viewer’s view', async () => {
    // A started game.
    const runner = createGameRunner(createInMemoryEnginePorts());
    await runner.startNewGame('mini', createTestGame());

    const snapshot = await runner.requestGameStateSnapshot(
      gameId,
      'mini',
      'spectator',
    );

    // A spectator reads neither hand.
    if (!snapshot.result) {
      throw new Error('the game is stored');
    }
    expect(snapshot.data.cardState.visibility).toBe('spectator');
  });

  it('sends a viewer the game’s record in that viewer’s view', async () => {
    // A started game.
    const runner = createGameRunner(createInMemoryEnginePorts());
    await runner.startNewGame('mini', createTestGame());

    const record = await runner.requestGameRecord(gameId, 'mini', 'whiteSeen');

    // White's record of a game nothing has yet happened in.
    if (!record.result) {
      throw new Error('the game is stored');
    }
    expect(record.data.visibility).toBe('whiteSeen');
    expect(record.data.events).toStrictEqual([]);
  });
});
