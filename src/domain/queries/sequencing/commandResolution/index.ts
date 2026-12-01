// The command resolution in progress.
export { getCurrentCommandResolutionState } from './getCurrentCommandResolutionState';

// That resolution when the command is a movement.
export { getMovementResolutionState } from './getMovementResolutionState';

// That resolution when the command is a ranged attack.
export { getRangedAttackResolutionState } from './getRangedAttackResolutionState';

// That shot once both players have answered and its target and supporters are
// named, before its result is written.
export { getRangedAttackResolutionReadyForAttackCalculation } from './getRangedAttackResolutionReadyForAttackCalculation';
export type { RangedAttackReadyForAttackCalculation } from './getRangedAttackResolutionReadyForAttackCalculation';

// The same readings, for a caller asking whether an order is under way.
// These answer `undefined` where the getters above throw.
export { findCurrentCommandResolutionState } from './findCurrentCommandResolutionState';
export { findMovementResolutionState } from './findMovementResolutionState';
export { findRangedAttackResolutionState } from './findRangedAttackResolutionState';
