import type { UnitSupport } from '@entities';

/**
 * Whether two unit supports name the same kind of unit: any unit, the same
 * trait, or the same unit type, whatever number of places each holds. Cards
 * that name the same thing stack into one stack of places after a rally
 * (§10.4.3); cards that name different things stay separate.
 *
 * @param support1 - One card's or stack's unit support
 * @param support2 - The other
 * @returns True when both name the same kind of unit
 */
export function isSameUnitSupportKind(
  support1: UnitSupport,
  support2: UnitSupport,
): boolean {
  // Named now, so a fault below can say which kind it met.
  const { supportType } = support1;
  switch (support1.supportType) {
    case 'generic': {
      // Generic support holds any unit at all, so every generic card stacks.
      const same = support2.supportType === 'generic';
      return same;
    }
    case 'trait': {
      // Trait support stacks only with support for that same trait: a
      // phalanx stack and a formation stack are two stacks.
      // A support of another kind holds no trait, so its trait reads as
      // missing and never equals this one; the kind check ahead of the trait
      // comparison adds nothing the comparison does not, so a mutant removing
      // it is equivalent.
      const same =
        support2.supportType === 'trait' && support1.trait === support2.trait;
      return same;
    }
    case 'unitType': {
      // Unit-type support stacks only with support naming that same type.
      // Likewise a support of another kind holds no unit type, so the kind
      // check ahead of the comparison is equivalent to leave out.
      const same =
        support2.supportType === 'unitType' &&
        support1.unitTypeId === support2.unitTypeId;
      return same;
    }
    // Every kind of unit support is handled above, and the compiler checks
    // it; a support of no kind the rules name is a fault in the card.
    default: {
      const _exhaustive: never = support1;
      throw new Error(`Unknown unit support type: ${String(supportType)}`);
    }
  }
}
