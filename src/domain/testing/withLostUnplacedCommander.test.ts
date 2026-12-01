import { createEmptyGameState } from '@factories';

import { withLostUnplacedCommander } from './withLostUnplacedCommander';

/**
 * A fixture: a commander lost without a board for it to fall from.
 */
describe('withLostUnplacedCommander function', () => {
  it('files the commander as lost and lists it among the lost', () => {
    const state = withLostUnplacedCommander(
      createEmptyGameState('standard'),
      'white',
    );

    expect(state.index.commanders.white).toBe('lost');
    expect(state.lostCommanders).toStrictEqual(['white']);
  });

  it('leaves the other side’s commander in reserve', () => {
    const state = withLostUnplacedCommander(
      createEmptyGameState('standard'),
      'white',
    );

    expect(state.index.commanders.black).toBe('reserved');
  });
});
