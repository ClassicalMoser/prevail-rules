import { getGame } from '@application/composable';
import { createInMemoryEnginePorts } from '@application/infra';
import { getExpectedEvent } from '@expected';
import { createChooseCardEvent } from '@factories';
import { whiteMiniStarterArmy } from '@sampleValues';
import { createLegalSetupUnitsEvent, createTestGame } from '@testing';
import { applyEvent } from '@transforms';
import { throwIfUndefined } from '@utils';
import { handlePlayerChoiceSubmission } from './handlePlayerChoiceSubmission';
import { startNewGame } from './startNewGame';

const gameId = '11111111-1111-4111-8111-111111111111';

/** A legal mini game, with the mini starter armies. */
const miniGame = createTestGame();

/**
 * A player's choice is checked by the rules, recorded, and followed by every
 * effect it leads to; a choice the rules refuse is answered with the cause.
 */
describe('handlePlayerChoiceSubmission function', () => {
  it('refuses a choice the game does not owe, naming the refusal as the rules’', async () => {
    // A new game, at setup: White owes the placing of its army (§3.5).
    const ports = createInMemoryEnginePorts();
    await startNewGame('mini', miniGame, ports);

    // White lays a card face down instead, which belongs to Phase 1.
    const card = throwIfUndefined(
      whiteMiniStarterArmy.commandCards[0],
      'the starter army has cards',
    );
    const chooseCard = createChooseCardEvent({ card, player: 'white' });

    const result = await handlePlayerChoiceSubmission(
      gameId,
      'mini',
      chooseCard,
      ports,
    );

    // The rules refused it, and the runner says so by name.
    expect(result).toStrictEqual({
      errorReason: 'Expected setupUnits, got chooseCard',
      failure: 'choiceRefused',
      result: false,
    });

    // The game did not take it: its stream is still empty.
    await expect(
      ports.gameStorage.getGame(gameId, 'mini'),
    ).resolves.toMatchObject({ data: { events: [] }, result: true });
  });

  it('records an accepted choice, and stops at the next choice the game owes', async () => {
    // A new mini game: White deploys first, then Black owes its deployment.
    const ports = createInMemoryEnginePorts();
    const game = createTestGame();
    await ports.gameStorage.saveNewGame(game);
    const deployment = createLegalSetupUnitsEvent(game.gameState);

    const result = await handlePlayerChoiceSubmission(
      gameId,
      'mini',
      deployment,
      ports,
    );

    // The choice was taken, and no effect is owed after it.
    expect(result).toStrictEqual({ data: undefined, result: true });

    // The stream holds White's deployment alone, and the game now waits on
    // Black.
    const stored = await getGame(gameId, 'mini', ports.gameStorage);
    if (!stored.result) {
      throw new Error('the game is stored');
    }
    expect(stored.data.events).toStrictEqual([deployment]);
    expect(getExpectedEvent(stored.data.gameState)).toStrictEqual({
      actionType: 'playerChoice',
      choiceType: 'setupUnits',
      playerSource: 'black',
    });
  });

  it('carries out every effect an accepted choice leads to, up to the next choice', async () => {
    // White has deployed; Black's deployment completes setup.
    const ports = createInMemoryEnginePorts();
    const fresh = createTestGame();
    const whiteDeployment = createLegalSetupUnitsEvent(fresh.gameState);
    const afterWhite = applyEvent(whiteDeployment, fresh.gameState);
    await ports.gameStorage.saveNewGame(
      createTestGame({ events: [whiteDeployment], gameState: afterWhite }),
    );
    const blackDeployment = createLegalSetupUnitsEvent(afterWhite);

    const result = await handlePlayerChoiceSubmission(
      gameId,
      'mini',
      blackDeployment,
      ports,
    );
    expect(result).toStrictEqual({ data: undefined, result: true });

    // The stream goes on past Black's deployment: the effects that follow
    // setup were carried out, until players owe their cards.
    const stored = await getGame(gameId, 'mini', ports.gameStorage);
    if (!stored.result) {
      throw new Error('the game is stored');
    }
    const { events, gameState } = stored.data;
    expect(events.length).toBeGreaterThan(2);
    expect(getExpectedEvent(gameState)).toMatchObject({
      actionType: 'playerChoice',
      choiceType: 'chooseCard',
    });
  });

  it('answers the storage’s refusal when an effect the choice leads to cannot be recorded', async () => {
    // White has deployed, so Black's deployment completes setup and the game
    // then owes effects. Storage takes the deployment, then fails.
    const memory = createInMemoryEnginePorts();
    const fresh = createTestGame();
    const whiteDeployment = createLegalSetupUnitsEvent(fresh.gameState);
    const afterWhite = applyEvent(whiteDeployment, fresh.gameState);
    await memory.gameStorage.saveNewGame(
      createTestGame({ events: [whiteDeployment], gameState: afterWhite }),
    );
    const blackDeployment = createLegalSetupUnitsEvent(afterWhite);
    const recordEvent = vi
      .fn()
      .mockImplementationOnce(memory.gameStorage.recordEvent)
      .mockResolvedValue({ errorReason: 'disk full', result: false });
    const ports = {
      ...memory,
      gameStorage: { ...memory.gameStorage, recordEvent },
    };

    const result = await handlePlayerChoiceSubmission(
      gameId,
      'mini',
      blackDeployment,
      ports,
    );

    // The choice was taken, but the effect after it was not kept, and the
    // storage's reason is the answer.
    expect(result).toStrictEqual({
      errorReason: 'disk full',
      failure: 'storage',
      result: false,
    });
  });
});
