import type { EnginePorts, NewGame } from '@application/ports';
import {
  blackMiniStarterArmy,
  blackStandardStarterArmy,
  whiteMiniStarterArmy,
  whiteStandardStarterArmy,
} from '@sampleValues';
import { createTestGame } from '@testing';
import { throwIfUndefined } from '@utils';
import { mathRandom } from '@application/infra';

import { parseLegalGameForMode } from '../utils/parseLegalGameForMode';
import { startNewGame } from './startNewGame';
import { getExpectedEvent } from '@expected';
import type { Game } from '@game';

const gameId = '11111111-1111-4111-8111-111111111111';

/** A legal mini game: its armies keep mini's army rules, as a game must to be started at all. */
const miniGame = createTestGame();

function createEnginePorts(overrides: {
  gameStateSubscribers?: EnginePorts['gameStateSubscribers'];
}): EnginePorts {
  return {
    gameStateSubscribers: overrides.gameStateSubscribers ?? [],
    random: mathRandom,
    gameStorage: {
      getGame: vi.fn(),
      saveNewGame: vi
        .fn()
        .mockResolvedValue({ data: undefined, result: true as const }),
      recordEvent: vi.fn(),
    },
  };
}

describe('startNewGame function', () => {
  it('tells a subscriber to the game of the new game’s state once it is saved', async () => {
    expect.hasAssertions();
    // One subscriber, listening to this game in this mode.
    const onGameStateChange = vi.fn();
    const ports = createEnginePorts({
      gameStateSubscribers: [
        {
          gameId,
          gameMode: 'mini',
          onError: vi.fn(),
          onGameStateChange,
        },
      ],
    });

    const outcome = await startNewGame('mini', miniGame, ports);

    // The game started, and its one subscriber was told once.
    expect(outcome).toStrictEqual({ data: undefined, result: true });
    expect(onGameStateChange).toHaveBeenCalledTimes(1);
    const [change] = onGameStateChange.mock.calls[0] ?? [];
    expect(change).toMatchObject({
      gameId,
      gameMode: 'mini',
    });
    expect(change?.gameState).toBeDefined();
  });

  it('tells only the subscribers to this game in this mode', async () => {
    expect.hasAssertions();
    // Three subscribers: one to this game, one to another game, and one to
    // this id in another mode.
    const matching = vi.fn();
    const wrongId = vi.fn();
    const wrongMode = vi.fn();
    const ports = createEnginePorts({
      gameStateSubscribers: [
        {
          gameId,
          gameMode: 'mini',
          onError: vi.fn(),
          onGameStateChange: matching,
        },
        {
          gameId: '44444444-4444-4444-8444-444444444444',
          gameMode: 'mini',
          onError: vi.fn(),
          onGameStateChange: wrongId,
        },
        {
          gameId,
          gameMode: 'standard',
          onError: vi.fn(),
          onGameStateChange: wrongMode,
        },
      ],
    });

    const outcome = await startNewGame('mini', miniGame, ports);

    // Only the subscriber to this game in this mode hears of it.
    expect(outcome).toStrictEqual({ data: undefined, result: true });
    expect(matching).toHaveBeenCalledTimes(1);
    expect(wrongId).not.toHaveBeenCalled();
    expect(wrongMode).not.toHaveBeenCalled();
  });

  it('answers a storage failure, in the storage’s own words, when the game cannot be saved', async () => {
    expect.hasAssertions();
    const ports = createEnginePorts({
      gameStateSubscribers: [],
    });
    // The storage already holds a game under this id and refuses a second.
    vi.mocked(ports.gameStorage.saveNewGame).mockResolvedValueOnce({
      errorReason: 'Game already exists',
      result: false,
    });

    const outcome = await startNewGame('mini', miniGame, ports);

    // The game has not started, and the reason is the storage's.
    expect(outcome).toStrictEqual({
      errorReason: 'Game already exists',
      failure: 'storage',
      result: false,
    });
  });

  it('reports a saved game as started when a subscriber throws, and still tells the others', async () => {
    expect.hasAssertions();
    // Two subscribers to the game: the first fails on every change.
    const boom = new Error('subscriber failed');
    const onGameStateChange = vi.fn(() => {
      throw boom;
    });
    const onError = vi.fn();
    const told = vi.fn();
    const ports = createEnginePorts({
      gameStateSubscribers: [
        {
          gameId,
          gameMode: 'mini',
          onError,
          onGameStateChange,
        },
        {
          gameId,
          gameMode: 'mini',
          onError: vi.fn(),
          onGameStateChange: told,
        },
      ],
    });

    const outcome = await startNewGame('mini', miniGame, ports);

    // The game is saved, so it has started: a caller told otherwise would
    // start it again under the same id.
    expect(outcome).toStrictEqual({ data: undefined, result: true });

    // The failing subscriber hears of its own failure, and the one after it
    // is still told of the new game.
    expect(onError).toHaveBeenCalledWith(boom);
    expect(told).toHaveBeenCalledTimes(1);
  });

  it('saves the game with the players and armies it was given', async () => {
    expect.hasAssertions();
    const ports = createEnginePorts({});

    await startNewGame('mini', miniGame, ports);

    expect(ports.gameStorage.saveNewGame).toHaveBeenCalledWith(
      expect.objectContaining({
        blackArmy: blackMiniStarterArmy,
        blackPlayer: miniGame.blackPlayer,
        gameMode: 'mini',
        id: gameId,
        whiteArmy: whiteMiniStarterArmy,
        whitePlayer: miniGame.whitePlayer,
      }),
    );
  });

  it('refuses a game whose army breaks the mode rules, and saves nothing', async () => {
    expect.hasAssertions();
    const ports = createEnginePorts({});
    // An army with nothing in it cannot meet mini's morale or its cards per
    // initiative.
    const empty = { ...whiteMiniStarterArmy, commandCards: [], units: [] };

    const outcome = await startNewGame(
      'mini',
      { ...miniGame, whiteArmy: empty },
      ports,
    );

    expect(outcome).toStrictEqual({
      errorReason: expect.stringContaining('total morale value of 10'),
      failure: 'illegalGame',
      result: false,
    });
    expect(ports.gameStorage.saveNewGame).not.toHaveBeenCalled();
  });

  it('starts a game that can be loaded again as a legal game', async () => {
    expect.hasAssertions();
    const ports = createEnginePorts({});

    await startNewGame('mini', miniGame, ports);
    const [saved] =
      vi.mocked(ports.gameStorage.saveNewGame).mock.calls[0] ?? [];

    // What was saved is what loading accepts: creation and loading agree on
    // what a legal game is.
    expect(parseLegalGameForMode('mini', saved)).toMatchObject({
      result: true,
    });
  });

  it('starts a standard game from the standard starter armies', async () => {
    expect.hasAssertions();
    const ports = createEnginePorts({});
    // A legal standard game: morale of 20, three cards at each initiative,
    // and a cost inside standard's 300.
    const standardGame: NewGame = {
      ...miniGame,
      blackArmy: blackStandardStarterArmy,
      whiteArmy: whiteStandardStarterArmy,
    };

    const outcome = await startNewGame('standard', standardGame, ports);

    expect(outcome).toStrictEqual({ data: undefined, result: true });
    expect(ports.gameStorage.saveNewGame).toHaveBeenCalledWith(
      expect.objectContaining({ gameMode: 'standard' }),
    );
  });

  it('refuses a mini army in a standard game, naming the rule it breaks', async () => {
    expect.hasAssertions();
    const ports = createEnginePorts({});

    // The mini starter army is legal for mini, but standard asks for 20
    // morale and three cards at each initiative.
    const outcome = await startNewGame('standard', miniGame, ports);

    expect(outcome).toStrictEqual({
      errorReason: expect.stringContaining('total morale value of 20'),
      failure: 'illegalGame',
      result: false,
    });
  });

  it('starts round 0 with both armies in reserve and their hands dealt, White to set up first', async () => {
    const ports = createEnginePorts({});

    await startNewGame('mini', miniGame, ports);

    const saved: Game = throwIfUndefined(
      vi.mocked(ports.gameStorage.saveNewGame).mock.calls[0]?.[0],
      'the game is saved',
    );
    const { gameState } = saved;
    // Every unit of both armies waits to be placed (§3.5).
    const armySize = (army: typeof whiteMiniStarterArmy) =>
      army.units.reduce((sum, unit) => sum + unit.count, 0);
    expect(gameState.reservedUnits).toHaveLength(
      armySize(whiteMiniStarterArmy) + armySize(blackMiniStarterArmy),
    );
    // Each army's command cards are its hand.
    if (gameState.cardState.visibility !== 'authoritative') {
      throw new Error('a new game is the engine’s own view');
    }
    expect(gameState.cardState.white.inHand).toHaveLength(
      whiteMiniStarterArmy.commandCards.length,
    );
    // Round 0: White, holding the initiative, sets up first.
    expect(gameState.currentRoundState.roundNumber).toBe(0);
    expect(getExpectedEvent(gameState)).toStrictEqual({
      actionType: 'playerChoice',
      choiceType: 'setupUnits',
      playerSource: 'white',
    });
  });

  it('saves the game with an empty stream, setup still to be recorded', async () => {
    const ports = createEnginePorts({});

    await startNewGame('mini', miniGame, ports);

    // Nothing has happened yet; setup's events join the stream as they come.
    expect(ports.gameStorage.saveNewGame).toHaveBeenCalledWith(
      expect.objectContaining({ events: [] }),
    );
  });
});
