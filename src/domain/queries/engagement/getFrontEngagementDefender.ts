import type { UnitWithPlacement } from '@entities';
import type { GameState } from '@game';
import { throwIfPending, throwIfUndefined } from '@utils';
import { getOtherPlayer } from '../player/getOtherPlayer';
import { getMovementResolutionState } from '../sequencing/commandResolution/getMovementResolutionState';
import { findPlayerUnitWithPosition } from '../unitPresence/findPlayerUnitWithPosition';
import { getFrontEngagementStateFromMovement } from './engagement';

/**
 * The defender of the front engagement under way, with where it stands.
 *
 * Both the procedure that offers the defender its retreats and the apply that
 * opens the retreat it chose ask who is falling back, so the finding is made
 * once here.
 *
 * @param state - The game state, in a movement whose engagement is a front one
 * @returns The defending unit, with the space and facing it holds
 * @throws Error when the movement's engagement is not a front one, when the
 * move has not been written, or when no defender stands in the space
 */
export function getFrontEngagementDefender(
  state: GameState,
): UnitWithPlacement {
  // Only a front defender may fall back (§6.3.2); a flank defender may not
  // and a rear one routs (§6.3.4, §6.3.3), so the engagement must be a front
  // one for there to be a defender in this sense.
  getFrontEngagementStateFromMovement(state);

  // An engagement starts only from a move already written, so the move is
  // written whenever a front engagement is under way.
  const { movingUnit: engagingUnit, targetPlacement } =
    getMovementResolutionState(state);
  const engagedSpace = throwIfPending(
    targetPlacement,
    'The move has not been written yet',
  );

  // The defender was already in the space when the engaging unit walked in
  // (§6.1.3), so it is the other side's unit there.
  const found = findPlayerUnitWithPosition(
    state.boardState,
    engagedSpace.coordinate,
    getOtherPlayer(engagingUnit.playerSide),
  );

  // A front engagement leaves both units in the space until the defender
  // falls back (§6.3.2), so a space without the defender is a fault in
  // whatever wrote the board.
  const defender = throwIfUndefined(
    found,
    'No defender stands in the engaged space',
  );

  // The defender, still standing where the engagement met it.
  return defender;
}
