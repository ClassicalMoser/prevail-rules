// The two applies in the order their results take effect (§7.5.6).
export { getMeleeAppliesInResolutionOrder } from './getMeleeAppliesInResolutionOrder';

// Whether both units' blows have been measured, so each has an apply.
export { areBothMeleeAppliesWritten } from './areBothMeleeAppliesWritten';

// The melee currently being resolved.
export { getMeleeResolutionState } from './getMeleeResolutionState';

// The two units fighting it, by colour.
export { getMeleeCombatants } from './getMeleeCombatants';
export type { MeleeCombatants } from './getMeleeCombatants';

// The same, `undefined` between one melee and the next.
export { findMeleeResolutionState } from './findMeleeResolutionState';

// Both commitments are done, and attack-apply has not opened yet.
export { getMeleeResolutionReadyForAttackCalculation } from './getMeleeResolutionReadyForAttackCalculation';

// Whose commitment to the melee is next owed, first player first (§7.2.2).
export { findPlayerOwingMeleeCommitment } from './findPlayerOwingMeleeCommitment';

// One side's own commitment to the melee, whichever order it was asked in.
export { getMeleeCommitmentForPlayer } from './getMeleeCommitmentForPlayer';

// Spaces still waiting for a melee this phase.
export { getRemainingMeleeEngagements } from './getRemainingMeleeEngagements';
