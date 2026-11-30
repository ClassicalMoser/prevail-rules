import type { PlayerSide } from '@entities';
import type {
  AttackApplyState,
  GameState,
  RetreatState,
  RoutState,
} from '@game';
import { isNone, isPending } from '@utils';
import { hasInitiative } from '@queries/player';
import { findRallyingPlayer } from '@queries/sequencing/rallyResolution/cleanupPhase/findRallyingPlayer';
import { findRallyResolutionState } from '@queries/sequencing/rallyResolution/findRallyResolutionState';
import { isOpenSubstep } from '../isOpenSubstep';

/**
 * Which parent holds a rout: the result of a ranged attack or of a melee, a
 * rear engagement during a move, a rally in cleanup, or a retreat that found
 * nowhere to go.
 */
export type RoutSource =
  | 'rangedAttack'
  | 'melee'
  | 'rearEngagementMovement'
  | 'rally'
  | 'retreat';

/** A rout slot, as a parent holds it before and after the substep opens. */
type RoutSlot = RoutState | 'pending' | 'bypassed';

/** A rout slot together with the parent holding it. */
interface RoutSlotLocation {
  /** The slot as its parent holds it, which may not be open yet. */
  routSlot: RoutSlot;
  /** The parent accountable for resolving it. */
  source: RoutSource;
}

/**
 * A rout and the parent accountable for resolving it.
 *
 * The writer finds where to put a rout here, and settleRout what a settled
 * rout closes.
 */
export interface RoutLocation {
  /** The open rout. */
  routState: RoutState;
  /** The parent accountable for resolving it. */
  source: RoutSource;
}

/**
 * The rout a retreat fell into.
 *
 * A defender with nowhere to go routs instead of giving ground, and that rout
 * is held by the retreat rather than by whatever forced the retreat.
 *
 * @param retreatSlot - The retreat slot on an apply or a front engagement
 * @returns The retreat's rout and its source, or `undefined` with no retreat
 */
function routOnRetreat(
  retreatSlot: RetreatState | 'pending' | 'bypassed',
): RoutSlotLocation | undefined {
  // No retreat was opened, so none can have fallen into a rout.
  if (!isOpenSubstep(retreatSlot)) {
    return undefined;
  }
  // The retreat's own rout slot: `'bypassed'` while it has somewhere to go.
  const nested = {
    routSlot: retreatSlot.routState,
    source: 'retreat' as const,
  };
  return nested;
}

/**
 * The rout an attack apply is accountable for: the one the attack opened
 * outright, or the one its retreat fell into.
 *
 * An apply holds an open rout of its own or one its retreat fell into, never
 * both: a retreat that falls into a rout closes the apply's own.
 *
 * @param apply - The attack apply
 * @param source - Which attack this apply belongs to
 * @returns The rout this apply is accountable for, if it holds one
 */
function routOnAttackApply(
  apply: AttackApplyState,
  source: 'rangedAttack' | 'melee',
): RoutSlotLocation | undefined {
  // The attack reached the unit's Rout and the rout is open.
  if (isOpenSubstep(apply.routState)) {
    const ownRout = { routSlot: apply.routState, source };
    return ownRout;
  }
  // Otherwise the only rout this apply can hold is one its retreat fell into.
  const retreatRout = routOnRetreat(apply.retreatState);
  return retreatRout;
}

/**
 * The rout the context being resolved holds, whoever it belongs to.
 *
 * @param state - The game state
 * @param player - The player whose side of a melee to read
 * @returns The rout the current context holds, if it holds one
 */
function routInCurrentContext(
  state: GameState,
  player: PlayerSide,
): RoutSlotLocation | undefined {
  // Setup has no phase yet, and asking before the round starts is fair.
  // Setup's `'none'` matches none of the phases below and falls through to the
  // final `undefined`, so a mutant removing this check is equivalent.
  const phaseState = state.currentRoundState.currentPhaseState;
  if (isNone(phaseState)) {
    return undefined;
  }

  if (phaseState.phase === 'issueCommands') {
    const commandResolution = phaseState.currentCommandResolutionState;
    // Between commands there is nothing to rout from.
    if (isPending(commandResolution)) {
      return undefined;
    }

    // Named now, so a fault below can say which kind it met.
    const { commandResolutionType } = commandResolution;
    switch (commandResolution.commandResolutionType) {
      case 'movement': {
        const engagement = commandResolution.engagementState;
        // The move has not stepped into an enemy, so nobody is engaged.
        if (isPending(engagement)) {
          return undefined;
        }
        const resolution = engagement.engagementResolutionState;
        // Engaging from the rear routs the defender outright. Engaging from the
        // front routs nobody.
        if (resolution.engagementType === 'rear') {
          const rearRout = {
            routSlot: resolution.routState,
            source: 'rearEngagementMovement' as const,
          };
          // The defender caught from behind (§6.3.3).
          return rearRout;
        }
        if (resolution.engagementType === 'front') {
          // A defender met head-on is offered a retreat only if it has
          // somewhere to go (§6.3.2), so its retreat never falls into a rout.
          // One here means the state was built wrong.
          const held = routOnRetreat(resolution.retreatState);
          if (held !== undefined && isOpenSubstep(held.routSlot)) {
            throw new Error(
              'A front engagement’s retreat holds a rout, which cannot happen: a defender with nowhere to fall back to stands (§6.3.2)',
            );
          }
          // The defender stood or gave ground, and neither routs it.
          return undefined;
        }
        // A flank engagement turns the defender and routs nobody.
        return undefined;
      }
      case 'rangedAttack': {
        const apply = commandResolution.attackApplyState;
        // The shot is not yet measured, so it has broken nobody.
        if (isPending(apply)) {
          return undefined;
        }
        // The shot's own rout, or the one its retreat fell into.
        return routOnAttackApply(apply, 'rangedAttack');
      }
      // An order is a move or a shot, and the compiler checks it; any other
      // order is a fault in the state.
      default: {
        const _exhaustive: never = commandResolution;
        throw new Error(
          `Unknown command resolution type: ${String(commandResolutionType)}`,
        );
      }
    }
  }

  if (phaseState.phase === 'resolveMelee') {
    const melee = phaseState.currentMeleeResolutionState;
    // Between engagements nobody is fighting, so nobody is routing.
    if (isPending(melee)) {
      return undefined;
    }
    // TODO(misleading): the slots are named for whose unit holds the result,
    // and resolve in the reverse order (`getMeleeAppliesInResolutionOrder`).
    // Settled by rewording as in `findRetreatLocation`.
    // Both sides strike at once, so both can be routing. The slots are named
    // for the order they resolve in, so the owner is placed in that order.
    const sideApply = hasInitiative(state, player)
      ? melee.attackOnFirstPlayerApplyState
      : melee.attackOnSecondPlayerApplyState;
    // The other unit's blow is not yet measured.
    if (isPending(sideApply)) {
      return undefined;
    }
    // This side's own rout, or the one its retreat fell into.
    return routOnAttackApply(sideApply, 'melee');
  }

  if (phaseState.phase === 'cleanup') {
    // Only the rally the step is on can be routing; before the rallies and
    // after them, none is.
    const rallying = findRallyingPlayer(state);
    if (rallying === undefined) {
      return undefined;
    }
    const rally = findRallyResolutionState(state, rallying);
    // The player on this step has not yet chosen whether to rally.
    if (rally === undefined) {
      return undefined;
    }
    const rallyRout = {
      routSlot: rally.routState,
      source: 'rally' as const,
    };
    // The units the support check left without a place (§10.4.6).
    return rallyRout;
  }

  // Play-cards and move-commanders rout nobody.
  return undefined;
}

/**
 * The rout this player owes cards for and the parent accountable for it, or
 * `undefined` when they are not routing.
 *
 * Five places hold a rout: the apply on a ranged attack, either side's apply
 * in a melee, a rear engagement during a movement, a rally during cleanup, and
 * a retreat that found nowhere to go — that last one nested inside a retreat,
 * which itself sits on an attack's apply. A front engagement's retreat never
 * holds one (§6.3.2).
 *
 * A rout belongs to the player who discards for it. Asking without naming that
 * player has no answer in a melee, where both sides strike at once and both
 * can be routing, so the player is part of the question.
 *
 * Whoever has to locate a rout by its owner reads it here: legality and the
 * discard choice's apply, through `findRoutState`; the procedure that works out
 * the penalty, through `findRoutAwaitingPenalty`; the rout writer, to know where
 * to write; and settleRout, to know what a settled rout closes. The sequencer
 * does not ask: it reads the rout slot on the parent it is already stepping
 * through. Nothing routing is an ordinary state, so this answers rather than
 * throwing.
 *
 * @param state - The game state
 * @param player - The player whose rout to find
 * @returns That player's rout and its parent, or `undefined` when they have none
 * @throws Error when a front engagement's retreat holds a rout, which no game
 * reaches
 */
export function findRoutLocation(
  state: GameState,
  player: PlayerSide,
): RoutLocation | undefined {
  const location = routInCurrentContext(state, player);
  // Nothing in play holds a rout, or its slot is not opened.
  if (location === undefined || !isOpenSubstep(location.routSlot)) {
    return undefined;
  }
  // The context can hold the other player's rout, so finding one is not yet
  // finding this player's.
  if (location.routSlot.player !== player) {
    return undefined;
  }
  // This player's rout, with the parent accountable for it.
  const found = { routState: location.routSlot, source: location.source };
  return found;
}
