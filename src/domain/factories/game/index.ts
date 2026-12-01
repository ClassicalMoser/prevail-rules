// Authoritative card state from up to two players' piles, black first.
export { createCardState } from './createCardState';

// A player's own card piles, every pile empty unless named.
export { createOwnedCardState } from './createOwnedCardState';

// Blank game for a mode: mode-sized board, empty piles, initiative white.
export { createEmptyGameState } from './createEmptyGameState';

// A round as it opens: round 0 is setup, later rounds start in Phase 1.
export { createOpenedRoundState } from './createOpenedRoundState';

// New game from both armies: that shell, dealt hands, reserved instances.
export { createInitialGameState } from './createInitialGameState';
