// One name for a space and a facing, to key a map by.
export { derivePlacementKey } from './derivePlacementKey';

// Two placements are the same space facing the same way.
export { isSameMovePath } from './isSameMovePath';
export { isSamePlacement } from './isSamePlacement';

// The same unit, standing the same way on the same space.
export { isSameUnitWithPlacement } from './isSameUnitWithPlacement';

// Where a path of steps and turns leaves a unit, by geometry alone.
export { findPlacementAfterPath } from './findPlacementAfterPath';
export { getPlacementAfterPath } from './getPlacementAfterPath';
