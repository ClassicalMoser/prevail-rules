import type { ResolveReverseEvent } from '@events';
import type { GameState, ReverseState } from '@game';
import { getPositionOfUnit, getReverseState } from '@queries';
import {
  moveUnitOnBoard,
  updateReverseState,
} from '@transforms/pureTransforms';

/**
 * Applies a ResolveReverseEvent to the game state.
 * The unit takes the event's facing and the reverse state is marked as completed.
 *
 * @param event - The resolve reverse event to apply
 * @param state - The current game state
 * @returns A new game state with the unit's facing updated and reverse state marked as completed
 * @throws Error when the attack on the unit's owner applied no reverse
 */
export function applyResolveReverseEvent<S extends GameState>(
  event: ResolveReverseEvent,
  state: S,
): S {
  // The unit turns about where it stands, to the facing the procedure worked out.
  // A reverse is not a move (§9.2.2): it keeps its space, wherever a retreat
  // before it left the unit, and only its facing changes.
  const standing = getPositionOfUnit(state, event.unit);
  const turned = moveUnitOnBoard(state, event.unit, {
    coordinate: standing.coordinate,
    facing: event.facing,
  });

  // The reverse this event resolves, on the attack whose results the unit is
  // taking: the shot's one apply, or in a melee the apply on its owner's side.
  // An attack that did not reach the unit's Reverse has none, and resolving
  // one then is a fault in the sequence.
  const currentReverseState = getReverseState(state, event.unit.playerSide);

  // Turned or not, the reverse has been carried out and is owed nothing more.
  const newReverseState: ReverseState = {
    ...currentReverseState,
    completed: true,
  };

  // The game with the unit facing its new way and the reverse closed, so the
  // rout stage can follow.
  const reversed = updateReverseState(turned, newReverseState);
  return reversed;
}
