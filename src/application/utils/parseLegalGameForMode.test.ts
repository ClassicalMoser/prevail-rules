import { createTestGame } from '@testing';
import { parseLegalGameForMode } from './parseLegalGameForMode';

/**
 * A game read from outside, whether a client's request to start one or the
 * storage's copy of one in play, is trusted only once it is a legal game of
 * the mode it is meant for.
 */
describe('parseLegalGameForMode function', () => {
  it('answers the game when it is legal in the mode asked for', () => {
    // A new mini game: its armies keep mini's army rules.
    const game = createTestGame();

    const parsed = parseLegalGameForMode('mini', game);

    // The game is answered as it was given.
    expect(parsed).toStrictEqual({ data: game, result: true });
  });

  it('refuses a value that is not a game, naming why', () => {
    // Nothing about this is a game.
    const parsed = parseLegalGameForMode('mini', { id: 'not-a-game' });

    // The refusal is illegalGame, and its reason names a missing field.
    expect(parsed).toMatchObject({
      errorReason: expect.stringContaining('Not a legal game:'),
      failure: 'illegalGame',
      result: false,
    });
  });

  it('refuses a game whose army breaks the mode’s rules', () => {
    // The mini starter armies are not legal in standard, which asks for 20
    // morale and three cards at each initiative.
    const game = createTestGame({ gameMode: 'standard' });

    const parsed = parseLegalGameForMode('standard', game);

    expect(parsed).toMatchObject({
      errorReason: expect.stringContaining('total morale value of 20'),
      failure: 'illegalGame',
      result: false,
    });
  });

  it('refuses a legal game played in another mode than the one asked for', () => {
    // A legal mini game, asked for as a standard one.
    const game = createTestGame();

    const parsed = parseLegalGameForMode('standard', game);

    // The mode asked for is the caller's claim, and it is wrong.
    expect(parsed).toStrictEqual({
      errorReason: 'Game mode mismatch: expected standard, got mini',
      failure: 'gameModeMismatch',
      result: false,
    });
  });
});
