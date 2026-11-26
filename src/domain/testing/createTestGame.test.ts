import { legalGameSchema } from '@legality';
import { createEmptyGameState } from '@factories';
import { createTestGame } from './createTestGame';

/** A spec that stores or runs a game needs one that storage would accept. */
describe('createTestGame function', () => {
  it('is a legal mini game as it stands, so a stored copy loads', () => {
    // No options: the game as a new mini game is dealt.
    const game = createTestGame();

    // Loading reads a stored game against the rules of its mode, and this
    // one passes.
    expect(legalGameSchema.safeParse(game).success).toBe(true);
    expect(game.gameMode).toBe('mini');
  });

  it('seats two fixed players under a fixed id', () => {
    const game = createTestGame();

    // The ids a spec can rely on, from one run to the next.
    expect(game.id).toBe('11111111-1111-4111-8111-111111111111');
    expect(game.whitePlayer).toBe('33333333-3333-4333-8333-333333333333');
    expect(game.blackPlayer).toBe('22222222-2222-4222-8222-222222222222');
  });

  it('starts with an empty stream, nothing yet having happened', () => {
    const game = createTestGame();

    // Setup's events join the stream as they are taken.
    expect(game.events).toStrictEqual([]);
  });

  it('deals every unit of both mini armies into reserve', () => {
    const game = createTestGame();

    // The mini starter armies field 10 units between them: none is on
    // the board yet, so all wait in reserve.
    expect(game.gameState.reservedUnits).toHaveLength(10);
  });

  it('keeps the id it is given', () => {
    const game = createTestGame({ id: 'game-1' });

    // A spec that never loads the game through the parser may name it plainly.
    expect(game.id).toBe('game-1');
  });

  it('plays in the mode it is given, on that mode’s board', () => {
    const game = createTestGame({ gameMode: 'standard' });

    // The standard mode is played on the standard board.
    expect(game.gameMode).toBe('standard');
    expect(game.gameState.boardState.boardType).toBe('standard');
  });

  it('holds the state it is given instead of a fresh deal', () => {
    // A game at setup with no armies dealt: the empty shell.
    const shell = createEmptyGameState('standard');
    const game = createTestGame({ gameMode: 'standard', gameState: shell });

    // The spec's own state is the game's state, so no reserve was dealt.
    expect(game.gameState.reservedUnits).toStrictEqual([]);
  });
});
