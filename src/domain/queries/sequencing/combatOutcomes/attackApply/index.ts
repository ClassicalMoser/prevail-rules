// Routes. An attack-apply sits on the ranged attack resolution, or on either
// side of a melee resolution.

// Attack-apply on the current ranged attack.
export { getRangedAttackApplyState } from './getRangedAttackApplyState';

// The attack-apply a resolution context names, for an event that carries one.

// The attack-apply holding a player's unit, in whichever attack is resolving.
export { getAttackApplyStateOfPlayer } from './getAttackApplyStateOfPlayer';

// Attack-apply for one side of the current melee.
export { getMeleeAttackApplyState } from './getMeleeAttackApplyState';

// The same, read off a melee already in hand; `'pending'` while not yet measured.
export { findMeleeAttackApplyState } from './findMeleeAttackApplyState';

// Selection. A rule of the game decides which candidate is answered about.

// The melee attack-apply still to close, in the order the attacks take effect.
export { findNextMeleeAttackApplyToClose } from './findNextMeleeAttackApplyToClose';
export { getAttackApplyToClose } from './getAttackApplyToClose';

// TODO(misleading): this heading has no export beneath it, and a melee opens
// the second player's unit first, not the initiative's. Settled by deleting it.
// The defender whose melee attack-apply is still open, initiative first.

// The stages an attack's results are carried out in (§7.5.2).
export { attackApplyStages } from './attackApplyStages';
export type { AttackApplyStage } from './attackApplyStages';

// The apply whose retreat, reverse or rout opens next.
export { getAttackApplyAwaitingOpen } from './getAttackApplyAwaitingOpen';
