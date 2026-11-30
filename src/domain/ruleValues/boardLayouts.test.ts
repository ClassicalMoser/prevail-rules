import { coordinateLayoutMap } from './boardLayouts';

/**
 * Each board size is the first rows and columns of the one labelling, counted
 * from the north-west corner (§2.1.3), so the smaller sizes nest in the larger.
 */
describe('the board layouts', () => {
  it('gives the standard board 12 rows and 18 columns, 216 spaces from A-1 to L-18', () => {
    // The standard board's own layout, read by its size.
    const { coordinates, depth, frontage } = coordinateLayoutMap.standard;

    // Twelve rows between the players, eighteen columns across (§2.1.3).
    expect(depth).toBe(12);
    expect(frontage).toBe(18);

    // Row by row from the north edge, each row from the west edge: the first
    // row's first two spaces, then the second row begins after 18 columns.
    expect(coordinates).toHaveLength(216);
    expect(coordinates.slice(0, 2)).toStrictEqual(['A-1', 'A-2']);
    expect(coordinates[18]).toBe('B-1');
    expect(coordinates[215]).toBe('L-18');
  });

  it('gives the small board 8 rows and 12 columns, 96 spaces from A-1 to H-12', () => {
    const { coordinates, depth, frontage } = coordinateLayoutMap.small;

    // Eight rows deep, twelve columns wide (§2.1.3).
    expect(depth).toBe(8);
    expect(frontage).toBe(12);

    expect(coordinates).toHaveLength(96);
    expect(coordinates[0]).toBe('A-1');
    expect(coordinates[95]).toBe('H-12');
  });

  it('gives the large board 24 rows and 36 columns, 864 spaces from A-1 to X-36', () => {
    const { coordinates, depth, frontage } = coordinateLayoutMap.large;

    // Twenty-four rows deep, thirty-six columns wide (§2.1.3).
    expect(depth).toBe(24);
    expect(frontage).toBe(36);

    expect(coordinates).toHaveLength(864);
    expect(coordinates[0]).toBe('A-1');
    expect(coordinates[863]).toBe('X-36');
  });
});
