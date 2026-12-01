import type { CommandCard } from '@entities';
import type { AuthoritativeGameState, IssueCommandsPhaseState } from '@game';
import { createIssueCommandsPhaseState } from '@testing/phaseStateHelpers';
import { updatePhaseState, updatePlayerCardState } from '@transforms';

/**
 * Puts the game in Phase 3 on the given issuing step, with the revealed
 * cards lying in play (§4.1.2, §4.3.1). The player whose step it is spends
 * the command on their own card in play, so a spec names the card for each
 * side whose command it reads.
 *
 * Who is the first player is the initiative the given game already holds
 * (§4.1.5); this does not change it.
 *
 * @param state - A game, with whatever units and commander the spec places
 * @param step - The issuing step the game is on
 * @param cards - The card each side has in play; a side left out keeps what
 * it had
 * @returns The game, on that issuing step
 */
export function issuingCommands(
  state: AuthoritativeGameState,
  step: IssueCommandsPhaseState['step'],
  cards: { black?: CommandCard; white?: CommandCard },
): AuthoritativeGameState {
  // Black's revealed card lies in play for the round, when the spec gives one.
  const withBlack =
    cards.black === undefined
      ? state
      : updatePlayerCardState(state, 'black', {
          ...state.cardState.black,
          inPlay: cards.black,
        });

  // And White's, when the spec gives one.
  const withCards =
    cards.white === undefined
      ? withBlack
      : updatePlayerCardState(withBlack, 'white', {
          ...withBlack.cardState.white,
          inPlay: cards.white,
        });

  // Phase 3, on the step the spec names.
  const issuing = updatePhaseState(
    withCards,
    createIssueCommandsPhaseState({ step }),
  );

  // The game, with a player on their issuing step.
  return issuing;
}
