import { derivePlacementKey } from './derivePlacementKey';

/**
 * A placement is a space and a facing; its key names both.
 */
describe('derivePlacementKey function', () => {
  it('names the space and the facing', () => {
    expect(derivePlacementKey('E-5', 'north')).toBe('E-5|north');
  });

  it('the same space facing another way is another key', () => {
    // Facing is half of where a unit stands (§2.3).
    expect(derivePlacementKey('E-5', 'northEast')).toBe('E-5|northEast');
  });

  it('another space facing the same way is another key', () => {
    expect(derivePlacementKey('E-6', 'north')).toBe('E-6|north');
  });
});
