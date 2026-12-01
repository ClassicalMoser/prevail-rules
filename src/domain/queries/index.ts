// An army list's cost, Morale, and spread of cards across initiative.
export {
  getArmyCost,
  getArmyMorale,
  countCommandCardsByInitiative,
} from './army';

// Attack totals and melee support.
export { applyAttackValue, getMeleeSupportValue } from './attack';

// Board geometry, occupancy of a coordinate, and a clear diagonal.
export {
  diagonalIsClear,
  getAdjacentSpaces,
  getBackSpaces,
  findNeighbourSide,
  getBoardCoordinates,
  getBoardCoordinatesWithEngagedUnits,
  getBoardSpace,
  findCommanderSpace,
  getCommanderSpace,
  isCommanderStandingOnSpace,
  getDiagonallyAdjacentSpaces,
  getFlankingSpaces,
  findForwardSpace,
  getForwardSpacesToEdge,
  getFrontSpaces,
  getInlineSpaces,
  getOrthogonallyAdjacentSpaces,
  findRearwardSpace,
  findStepFacing,
  getSingleUnitWithPlacementAtCoordinate,
  getSpacesAhead,
  getSpacesBehind,
  getSpacesInArc,
  getHalfPlaneInDirection,
  findGridPosition,
  getGridPosition,
  findCoordinateAtPosition,
  getDiagonalCornerSpaces,
  listInBoardOrder,
  getSpacesApart,
  getSpacesWithinDistance,
} from './board';

// Card piles, initiative, and command equality.
export {
  areModifiersEqual,
  areModifiersArraysEqual,
  areRestrictionsEqual,
  areCommandsEqual,
  isSameUnitSupportKind,
  areUnitSupportsEqual,
  isSameCard,
  isSameCardValue,
  calculateInitiative,
  hasPlayerChosenCard,
  haveBothPlayersChosenCards,
  findCardInPlay,
  getCardInPlay,
  getHiddenPlayerCardState,
  findOwnedPlayerCardState,
  getOwnedPlayerCardState,
  getTopDiscardedCard,
  getPlayedCards,
  modifiersFromCompletedCommitment,
  isCommitmentChoiceType,
} from './card';

// Front, flank, and rear, including movement engagements.
export {
  findEngagementType,
  getEngagementStateFromMovement,
  getFrontEngagementStateFromMovement,
  findFrontEngagementStateFromMovement,
  findRearEngagementStateFromMovement,
  getFrontEngagementDefender,
  getFrontEngagementStage,
  getFlankEngagementStateFromMovement,
  getRearEngagementStateFromMovement,
  isEngagementFromFront,
  isEngagementFromFlank,
  isEngagementFromRear,
} from './engagement';

// Opposite, left, right, neighbors, one turn's reach, and the diagonal check.
export {
  getOppositeFacing,
  getLeftFacing,
  getRightFacing,
  getAdjacentFacings,
  getOrthogonalFacings,
  getFacingsOneTurnAway,
  getTurnedFacing,
  isDiagonalFacing,
} from './facings';

// Empty hand, an unpayable rout discard, or an army destroyed to the last unit.
export {
  findWinnerFromEmptyHands,
  findWinnerFromUnpayableRoutDiscard,
  findWinnerFromNoUnits,
  findGameOverWinner,
  isChoosingCardsInSecret,
} from './gameOver';

// Where every piece is by name, worked out from the board and the lists.
export { deriveGameStateIndex, listPiecePlaces } from './gameStateIndex';
export type { CommanderPlace, UnitPlace } from './gameStateIndex';

// Command lines present on the board from a unit.
export {
  canJoinLine,
  findRankSpanBetweenEnds,
  getLineBetweenEnds,
  getLineSegmentContainingUnit,
} from './line';

// The other seat.
export { getOtherPlayer } from './player';
export { hasInitiative } from './player';
// The two sides in the order their units suffer an attack's results.
export { getPlayersInResolutionOrder } from './player';
// Whether a side is among those the next choice is asked of.
export { isSideAsked } from './player';

// Where the turn is, and the substep currently in progress.
export {
  getCurrentPhaseState,
  findCurrentPhaseState,
  getPlayCardsPhaseState,
  getMoveCommandersPhaseState,
  getMoveCommandersStepAfter,
  getIssueCommandsPhaseState,
  getRemainingUnitsForPlayer,
  getCommandingPlayer,
  getResolveStepAfterIssuing,
  getStepAfterResolvingCommands,
  getCommandedUnitsForPlayer,
  getResolveMeleePhaseState,
  getCleanupPhaseState,
  getCurrentStep,
  getSubstepsInProgress,
  getCurrentInitiative,
  getCurrentCommandResolutionState,
  getMovementResolutionState,
  getRangedAttackResolutionState,
  getRangedAttackResolutionReadyForAttackCalculation,
  findCurrentCommandResolutionState,
  findMovementResolutionState,
  findRangedAttackResolutionState,
  areBothMeleeAppliesWritten,
  getMeleeAppliesInResolutionOrder,
  getMeleeResolutionState,
  getMeleeCombatants,
  findMeleeResolutionState,
  findPlayerOwingMeleeCommitment,
  getMeleeCommitmentForPlayer,
  getMeleeResolutionReadyForAttackCalculation,
  getRemainingMeleeEngagements,
  findRallyResolutionState,
  getRallyResolutionState,
  getCurrentRallyResolutionState,
  getRoutStateFromRally,
  getRallyResolutionStateForCurrentStep,
  getRallyResolutionStateAwaitingBurn,
  getRallyResolutionStateAwaitingUnitSupport,
  findRallyingPlayer,
  getRallyingPlayer,
  isAwaitingUnitSupport,
  getNextStepForChooseRally,
  getNextStepForResolveRally,
  isOpenSubstep,
  getRangedAttackApplyState,
  attackApplyStages,
  getAttackApplyAwaitingOpen,
  getAttackApplyStateOfPlayer,
  getMeleeAttackApplyState,
  findMeleeAttackApplyState,
  findNextMeleeAttackApplyToClose,
  getAttackApplyToClose,
  getReverseStateFromAttackApply,
  getNextMeleeReverseState,
  getRetreatStateFromAttackApply,
  getRangedAttackRetreatState,
  getMeleeRetreatState,
  getRangedAttackRoutState,
  getMeleeRoutState,
  getRangedAttackReverseState,
  getMeleeReverseState,
  getReverseState,
  findRetreatAwaitingChoice,
  findRetreatAwaitingMove,
  findRetreatAwaitingRout,
  getRetreatAwaitingRout,
  findRetreatLocation,
  getRetreatLocation,
  getFrontEngagementRetreatState,
  findRetreatState,
  getRetreatState,
  findRoutAwaitingPenalty,
  findRoutLocation,
  findRoutOwingDiscard,
  findRoutState,
  isAwaitingRoutDiscard,
  getRoutState,
  getRoutStateFromAttackApply,
  getNextMeleeRoutState,
  getRearEngagementRoutState,
} from './sequencing';
export type { EngagementType, FrontEngagementStage } from './engagement';
export type {
  RetreatLocation,
  RetreatSource,
  AttackApplyStage,
  MeleeCombatants,
  RangedAttackReadyForAttackCalculation,
  RoutLocation,
} from './sequencing';

// Unit stats, identity, support, and who is on the board.
export {
  arrayWithoutUnit,
  findUnitIndex,
  getCurrentUnitStat,
  getRawUnitStat,
  getReservedUnit,
  getPlayerUnitsInReserve,
  getPlayerUnitsOnBoard,
  getPlayerUnitsWithPlacementOnBoard,
  canBeOrdered,
  hasUnitInArray,
  hasUnitInSet,
  isDefenseStat,
  isFriendlyUnit,
  isSameInstanceNumber,
  isSameUnitInstance,
  isSameUnitType,
  matchesUnitRequirements,
  setWithoutUnit,
  unitMatchesSupport,
  unitMatchesInspirationRange,
  unitTypeMatchesRestrictions,
} from './unit';

// Whether two placements, or two units with their placements, are the same;
// and where a path of steps and turns leaves a unit.
export {
  derivePlacementKey,
  findPlacementAfterPath,
  getPlacementAfterPath,
  isSameMovePath,
  isSamePlacement,
  isSameUnitWithPlacement,
} from './unitLocation';

// What stands on a space, where a unit is standing, and whether an enemy
// occupies the space.
export {
  findPlayerUnitWithPosition,
  findUnitWithPlacementOnBoard,
  findPositionOfUnit,
  getPositionOfUnit,
  getUnitWithPlacementOnBoard,
  hasEngagedUnits,
  hasEnemyUnit,
  hasNoUnit,
  hasSingleUnit,
  isUnengagedUnit,
  isAtPlacement,
} from './unitPresence';
