import type { Modifier, UnitWithPlacement } from '@entities';
import type { GameState } from '@game';
import {
  getBoardCoordinates,
  getBoardSpace,
  getOtherPlayer,
  hasSingleUnit,
  isFriendlyUnit,
} from '@queries';

import { canUnitRangedAttackTarget } from './canUnitRangedAttackTarget';

/**
 * Enemy units the sole attacker may target: enemies inside the attacker's
 * front arc out to their current range (unengaged attacker, range &gt; 0).
 * No line-of-sight check. One defender per attack.
 *
 * Asked at the shooter's own Range to decide whether a unit may be named to
 * shoot at all (`getLegalRangedAttackers`), and with its committed card to
 * list what it may aim at (`getLegalShooterTargets`); the bot asks it too.
 *
 * @param attacker - The shooter, where it stands
 * @param gameState - The game, for the board and the stats in force
 * @param modifiers - The shooter's committed card, when there is one; its
 * Range reaches one space further (§4.3.11 step 2)
 * @returns Every enemy it may shoot at, in board order
 */
export function getLegalRangedAttackTargets(
  attacker: UnitWithPlacement,
  gameState: GameState,
  modifiers?: Modifier[],
): UnitWithPlacement[] {
  // A shot is aimed at the other side's units.
  const enemy = getOtherPlayer(attacker.unit.playerSide);
  const targets: UnitWithPlacement[] = [];

  // Every space is looked at, in board order, so the list is stable.
  for (const coordinate of getBoardCoordinates(gameState.boardState)) {
    const space = getBoardSpace(gameState.boardState, coordinate);

    // A target stands alone. A unit in an engaged space is never a target:
    // you cannot shoot into a melee (§4.3.11 step 3, §7.4.2). An empty space
    // holds nothing to shoot.
    if (!hasSingleUnit(space.unitPresence)) {
      continue;
    }

    // Only an enemy is a target. `canUnitRangedAttackTarget` refuses a
    // friend as well; this passes over one before the arc is measured.
    if (!isFriendlyUnit(space.unitPresence.unit, enemy)) {
      continue;
    }

    // The enemy where it stands, kept if the attacker can reach it.
    const target: UnitWithPlacement = {
      placement: { coordinate, facing: space.unitPresence.facing },
      unit: space.unitPresence.unit,
    };
    if (canUnitRangedAttackTarget(attacker, target, gameState, modifiers)) {
      targets.push(target);
    }
  }

  // Every enemy the attacker may aim at; empty when it can reach none.
  return targets;
}
