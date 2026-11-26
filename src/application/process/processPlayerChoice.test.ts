import { createInMemoryEnginePorts } from '@application/infra';
import { getExpectedEvent } from '@expected';
import { createChooseCardEvent } from '@factories';
import { whiteMiniStarterArmy } from '@sampleValues';
import { createLegalSetupUnitsEvent, createTestGame } from '@testing';
import { throwIfUndefined } from '@utils';
import { processPlayerChoice } from './processPlayerChoice';

const gameId = '11111111-1111-4111-8111-111111111111';

/**
 * A player's choice is taken into the game only if the rules allow it: the
 * game is loaded, the choice is checked against what the game owes, and an
 * allowed choice is recorded.
 */
describe('processPlayerChoice function', () => {
  it('answers gameNotFound when no game is stored under the id', async () => {
    // Nothing was saved, so there is no game to take a choice.
    const ports = createInMemoryEnginePorts();
    const card = throwIfUndefined(
      whiteMiniStarterArmy.commandCards[0],
      'the starter army has cards',
    );
    const chooseCard = createChooseCardEvent({ card, player: 'white' });

    const result = await processPlayerChoice(gameId, 'mini', chooseCard, ports);

    // The choice is not looked at, and the id is reported unknown.
    expect(result).toStrictEqual({
      errorReason: `Game ${gameId} not found`,
      failure: 'gameNotFound',
      result: false,
    });
  });

  it('refuses a choice the game does not owe, and records nothing', async () => {
    // A new mini game: White owes the placing of its army (§3.5).
    const ports = createInMemoryEnginePorts();
    await ports.gameStorage.saveNewGame(createTestGame());

    // White lays a card face down, which belongs to Phase 1.
    const card = throwIfUndefined(
      whiteMiniStarterArmy.commandCards[0],
      'the starter army has cards',
    );
    const chooseCard = createChooseCardEvent({ card, player: 'white' });

    const result = await processPlayerChoice(gameId, 'mini', chooseCard, ports);

    // The rules' reason is the answer.
    expect(result).toStrictEqual({
      errorReason: 'Expected setupUnits, got chooseCard',
      failure: 'choiceRefused',
      result: false,
    });

    // The game's stream is as it was.
    await expect(
      ports.gameStorage.getGame(gameId, 'mini'),
    ).resolves.toMatchObject({ data: { events: [] }, result: true });
  });

  it('records a choice the game owes, and answers the state it led to', async () => {
    // A new mini game, and White's legal deployment of its army.
    const ports = createInMemoryEnginePorts();
    const game = createTestGame();
    await ports.gameStorage.saveNewGame(game);
    const deployment = createLegalSetupUnitsEvent(game.gameState);

    const result = await processPlayerChoice(gameId, 'mini', deployment, ports);

    // White has deployed, so the game now owes Black's deployment.
    if (!result.result) {
      throw new Error('the choice was refused');
    }
    expect(getExpectedEvent(result.data)).toStrictEqual({
      actionType: 'playerChoice',
      choiceType: 'setupUnits',
      playerSource: 'black',
    });

    // The choice joined the game's stream.
    await expect(
      ports.gameStorage.getGame(gameId, 'mini'),
    ).resolves.toMatchObject({ data: { events: [deployment] }, result: true });
  });
});
