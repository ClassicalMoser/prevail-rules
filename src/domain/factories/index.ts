// Empty small board: plain spaces, no units.
export { createEmptySmallBoard } from './board';

// Empty standard board: plain spaces, no units.
export { createEmptyStandardBoard } from './board';

// Empty large board: plain spaces, no units.
export { createEmptyLargeBoard } from './board';

// An empty board of any size, from the size alone.
export { createEmptyBoard } from './board';

// Blank game for a mode: mode-sized board, empty piles, initiative white.
export { createEmptyGameState } from './game';

// A round as it opens: round 0 is setup, later rounds start in Phase 1.
export { createOpenedRoundState } from './game';

// New game from both armies: empty shell, dealt hands, reserved instances.
export { createInitialGameState } from './game';

// A player's own card piles, every pile empty unless named.
export { createOwnedCardState } from './game';

// Authoritative card state from up to two players' piles, black first.
export { createCardState } from './game';

// Player choice events, each with its fixed eventType and choiceType filled in.
export { createAssignUnitSupportEvent } from './playerChoices';
export { createChooseCardEvent } from './playerChoices';
export { createChooseMeleeResolutionEvent } from './playerChoices';
export { createChooseRallyEvent } from './playerChoices';
export { createChooseRetreatOptionEvent } from './playerChoices';
export { createChooseRoutDiscardEvent } from './playerChoices';
export { createChooseWhetherToRetreatEvent } from './playerChoices';
export { createCommitToMeleeEvent } from './playerChoices';
export { createCommitToMovementEvent } from './playerChoices';
export { createCommitToRangedAttackEvent } from './playerChoices';
export { createCommitToRangedDefenseEvent } from './playerChoices';
export { createIssueCommandsEvent } from './playerChoices';
export { createMoveCommanderEvent } from './playerChoices';
export { createChooseMovingUnitEvent } from './playerChoices';
export { createMoveUnitEvent } from './playerChoices';
export { createChooseShooterEvent } from './playerChoices';
export { createPerformRangedAttackEvent } from './playerChoices';
export { createSetupUnitsEvent } from './playerChoices';

// Placement from a coordinate and a facing.
export { createUnitPlacement } from './unitLocation';

// What a board space holds: nobody, one unit, or two units engaged.
export {
  createEngagedUnitPresence,
  createNoneUnitPresence,
  createSingleUnitPresence,
} from './unitPresence';

// Unit instance from side, unit type, and instance number.
export { createUnitInstance } from './unit';

// Every unit an army brings, one instance per piece, numbered within its type.
export { createArmyUnits } from './unit';

// A unit's key in the game state's index: side, type id and number.
export { createUnitIndexKey } from './unit';

// Each phase as it opens, in the order a round plays them.
export {
  createOpenedPlayCardsPhaseState,
  createOpenedMoveCommandersPhaseState,
  createOpenedIssueCommandsPhaseState,
  createOpenedResolveMeleePhaseState,
  createOpenedCleanupPhaseState,
} from './phases';

// The attack-apply an attack leaves behind, with each outcome due or bypassed.
export { createAttackApplyState } from './substeps';

// Each other substep as it opens: nothing yet chosen or resolved, owing what
// the rules say is owed.
export {
  createOpenedEngagementState,
  createOpenedFlankEngagementResolutionState,
  createOpenedFrontEngagementResolutionState,
  createOpenedMeleeResolutionState,
  createOpenedMovementResolutionState,
  createOpenedRangedAttackResolutionState,
  createOpenedRearEngagementResolutionState,
  createOpenedRallyResolutionState,
  createOpenedRetreatState,
  createOpenedReverseState,
  createOpenedRoutState,
} from './substeps';
