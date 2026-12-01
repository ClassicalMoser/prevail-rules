// Everything the application is handed to run on.
export type { EnginePorts } from './enginePorts';
/**
 * **Outbound ports** (driven by the application, implemented by infrastructure).
 *
 * Types here stay **relatively wide** (`Game`, `GameState`, …): adapters
 * only see storage and transport shapes. **Narrower** guarantees
 * are established **after** load (`parseLegalGameForMode`, `getGame`, `getGameState`): a legal game of the mode
 * asked for, whose state is authoritative; then passed into
 * `process/*` where stricter typing pays off.
 */
// What the application offers its caller, and what a new game needs.
export type { GameRunner, NewGame } from './gameRunner';
// The news of a stored change, and who listens for it.
export type { GameStateChange } from './gameStateChange';
export type { GameStateSubscriber } from './gameStateSubscriber';
// Where games and their events are kept.
export type { GameStorage } from './gameStorage';
// What a port answers, which names no cause.
export type {
  PortFailureResponse,
  PortResponse,
  PortSuccessResponse,
} from './portResponse';
// What the runner answers, naming the cause of a failure.
export type {
  RunnerFailure,
  RunnerFailureResponse,
  RunnerResponse,
} from './runnerResponse';
export { runnerFailures, runnerFailureSchema } from './runnerResponse';
