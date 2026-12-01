// Routes. A reverse sits on an attack apply, reached through the ranged attack
// or through either side of a melee.

// Reverse stored on an attack-apply.
export { getReverseStateFromAttackApply } from './getReverseStateFromAttackApply';

// Reverse on the ranged attack's apply.
export { getRangedAttackReverseState } from './getRangedAttackReverseState';

// Reverse on one side of the melee's apply.
export { getMeleeReverseState } from './getMeleeReverseState';

// Reverse this player's unit is owed, whichever attack turned it; throws when it has none.
export { getReverseState } from './getReverseState';

// Selection. A rule of the game decides which candidate is answered about.

// TODO(misleading): a melee turns the second player's unit first (§7.5.6), not
// the initiative's. Settled by rewording to "second player's unit first".
// The reverse still open in the current melee, initiative first.
export { getNextMeleeReverseState } from './getNextMeleeReverseState';
