import type { SetupUnitsEvent } from '@events';
import type { AuthoritativeGameState } from '@game';
import { createSetupUnitsEvent } from '@factories';
import { throwIfUndefined } from '@utils';
import { getLegalPlayerChoiceOptions } from '@validation';

/**
 * A deployment the rules accept, for a game on a player's setup step: every
 * unit the player holds in reserve, each on its own open space of their
 * setup zone, facing south, and the commander on the first of those spaces.
 * For a spec that needs a game past setup's first choice, whatever the
 * deployment is.
 *
 * @param state - A game whose next owed choice is a deployment
 * @returns The deployment, for the player who owes it
 * @throws When the game does not owe a deployment, or has too few open spaces
 */
export function createLegalSetupUnitsEvent(
  state: AuthoritativeGameState,
): SetupUnitsEvent {
  // The rules say who is placing and which spaces are open to them.
  const offer = getLegalPlayerChoiceOptions(state);
  if (offer?.choiceType !== 'setupUnits') {
    throw new Error('the game does not owe a deployment');
  }
  const { coordinates, player, units } = offer.setupUnits;

  // One unit to a space (§3.5.1), the whole army at once.
  const unitPlacements = units.map((unit, index) => ({
    placement: {
      coordinate: throwIfUndefined(coordinates[index], 'a space for each unit'),
      facing: 'south' as const,
    },
    unit,
  }));

  // The commander stands on the first open space.
  const commanderCoordinate = throwIfUndefined(coordinates[0], 'a space');
  const deployment = createSetupUnitsEvent({
    commanderCoordinate,
    player,
    unitPlacements,
  });

  // The deployment, for the player whose setup step it is.
  return deployment;
}
