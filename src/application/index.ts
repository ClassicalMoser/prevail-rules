/** Application layer: use cases, process pipeline, and port types. Narrow storage payloads in composables before `process/*`. */
// The runner a server holds: one call per use case, over the ports given.
export { createGameRunner } from './gameRunner';
// Default infrastructure: in-memory storage and the live-play random source.
export {
  createInMemoryEnginePorts,
  createInMemoryGameStorage,
  mathRandom,
} from './infra';
// The ports the runner is given, and what it and they answer.
export type {
  EnginePorts,
  GameRunner,
  GameStateChange,
  GameStateSubscriber,
  GameStorage,
  NewGame,
  PortFailureResponse,
  PortResponse,
  PortSuccessResponse,
  RunnerFailure,
  RunnerFailureResponse,
  RunnerResponse,
} from './ports';
// The causes a runner failure may name, and their schema for the wire.
export { runnerFailures, runnerFailureSchema } from './ports';
