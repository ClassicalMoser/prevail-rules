import type { Modifier } from '@entities';

/**
 * Compares two Modifier objects for equivalence (not reference equality) by comparing all properties.
 * Its only caller is `areModifiersArraysEqual`, which compares a card's command
 * or round effect in `isSameCardValue`.
 *
 * @param modifier1 - First modifier object
 * @param modifier2 - Second modifier object
 * @returns Whether the two modifiers have the same type and value
 */
export function areModifiersEqual(
  modifier1: Modifier,
  modifier2: Modifier,
): boolean {
  // Different types cannot be the same modifier
  if (modifier1.type !== modifier2.type) {
    return false;
  }
  // Same type with a different value cannot match
  if (modifier1.value !== modifier2.value) {
    return false;
  }

  // All checks passed, so we return true.
  return true;
}
