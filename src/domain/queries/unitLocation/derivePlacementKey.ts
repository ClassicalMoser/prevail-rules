import type { UnitFacing } from '@entities';
import type { Coordinate } from '@ruleValues';

/**
 * One name for a placement, to key a map by: the same space facing the same
 * way gives the same key, and any other gives another. It takes the space and
 * the facing separately, so a caller holding either a placement or a point in
 * a move builds no object just to ask.
 *
 * Used by the move walk and the move size comparison, where it is asked for
 * every point of every move a bot weighs.
 *
 * @param coordinate - The space a unit stands on
 * @param facing - The way it faces there
 * @returns The key naming that space and facing
 */
export function derivePlacementKey(
  coordinate: Coordinate,
  facing: UnitFacing,
): string {
  // Facing is half of where a unit stands (§2.3), so the key holds both: a
  // unit on the same space looking another way is somewhere else.
  const key = `${coordinate}|${facing}`;

  // The same placement always names itself the same way.
  return key;
}
