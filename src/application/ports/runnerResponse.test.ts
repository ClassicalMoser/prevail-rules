import { runnerFailures, runnerFailureSchema } from './runnerResponse';

/** A caller of the runner tells why a request failed by one of a fixed set of names. */
describe('the runner failure schema', () => {
  it('accepts each way the runner can fail, and no other', () => {
    // The six causes a runner reports, by name.
    expect(runnerFailures).toStrictEqual([
      'gameNotFound',
      'illegalGame',
      'gameModeMismatch',
      'storage',
      'choiceRefused',
      'gameOver',
    ]);

    // Each is read as itself.
    for (const failure of runnerFailures) {
      expect(runnerFailureSchema.parse(failure)).toBe(failure);
    }
  });

  it('refuses a name that is not a way the runner fails', () => {
    // A cause the runner never reports, such as one from a transport.
    expect(runnerFailureSchema.safeParse('timeout').success).toBe(false);
  });
});
