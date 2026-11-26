import { getGame } from '@application/composable';
import { createInMemoryEnginePorts } from '@application/infra';
import { getExpectedEvent } from '@expected';
import { createLegalSetupUnitsEvent, createTestGame } from '@testing';
import { applyEvent } from '@transforms';
import { advanceUntilPlayerChoice } from './advanceUntilPlayerChoice';

const gameId = '11111111-1111-4111-8111-111111111111';

/**
 * A game left waiting after a choice is moved on by the effects it owes. This
 * is how the game picks up again when nobody has a choice to submit.
 */
describe('advanceUntilPlayerChoice function', () => {
  it('answers gameNotFound when no game is stored under the id', async () => {
    // Nothing was saved, so there is no game to move on.
    const ports = createInMemoryEnginePorts();

    const result = await advanceUntilPlayerChoice(gameId, 'mini', ports);

    // The id is reported unknown.
    expect(result).toStrictEqual({
      errorReason: `Game ${gameId} not found`,
      failure: 'gameNotFound',
      result: false,
    });
  });

  it('leaves a game that owes a player’s choice as it is', async () => {
    // A new game: White owes its deployment, which no effect can supply.
    const ports = createInMemoryEnginePorts();
    await ports.gameStorage.saveNewGame(createTestGame());

    const result = await advanceUntilPlayerChoice(gameId, 'mini', ports);

    // Nothing was owed but the choice, so nothing was recorded.
    expect(result).toStrictEqual({ data: undefined, result: true });
    await expect(
      ports.gameStorage.getGame(gameId, 'mini'),
    ).resolves.toMatchObject({ data: { events: [] }, result: true });
  });

  it('carries out the effects the game owes, up to the players’ cards', async () => {
    // Both sides have deployed, so setup is complete and the game owes the
    // effects that begin the first round.
    const ports = createInMemoryEnginePorts();
    const fresh = createTestGame();
    const whiteDeployment = createLegalSetupUnitsEvent(fresh.gameState);
    const afterWhite = applyEvent(whiteDeployment, fresh.gameState);
    const blackDeployment = createLegalSetupUnitsEvent(afterWhite);
    const afterBlack = applyEvent(blackDeployment, afterWhite);
    await ports.gameStorage.saveNewGame(
      createTestGame({
        events: [whiteDeployment, blackDeployment],
        gameState: afterBlack,
      }),
    );

    const result = await advanceUntilPlayerChoice(gameId, 'mini', ports);
    expect(result).toStrictEqual({ data: undefined, result: true });

    // The effects joined the stream after the two deployments, and the game
    // now waits on the players' cards.
    const stored = await getGame(gameId, 'mini', ports.gameStorage);
    if (!stored.result) {
      throw new Error('the game is stored');
    }
    expect(stored.data.events.length).toBeGreaterThan(2);
    expect(getExpectedEvent(stored.data.gameState)).toMatchObject({
      actionType: 'playerChoice',
      choiceType: 'chooseCard',
    });
  });
});
