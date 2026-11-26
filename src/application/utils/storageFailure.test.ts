import { storageFailure } from './storageFailure';

/** A storage that refuses or fails is reported to the runner's caller as a storage failure. */
describe('storageFailure function', () => {
  it('names the failure storage and keeps the adapter’s own words', () => {
    // The adapter says what went wrong in its own terms.
    const failure = storageFailure({
      errorReason: 'connection lost',
      result: false,
    });

    // The runner's caller is told it was the storage, and why.
    expect(failure).toStrictEqual({
      errorReason: 'connection lost',
      failure: 'storage',
      result: false,
    });
  });
});
