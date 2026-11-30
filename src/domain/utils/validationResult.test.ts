import {
  failValidationResultSchema,
  passValidationResultSchema,
  validationResultSchema,
} from './validationResult';

/**
 * A validation answers with a result and never throws: a pass carries nothing
 * more, a failure carries the reason the choice was rejected.
 */
describe('the validation result schemas', () => {
  it('reads a pass as it is written, with nothing else on it', () => {
    // A pass is only its `result`; another key is not part of one.
    expect(passValidationResultSchema.safeParse({ result: true }).success).toBe(
      true,
    );
    expect(
      passValidationResultSchema.safeParse({ result: true, extra: 1 }).success,
    ).toBe(false);
    expect(passValidationResultSchema.safeParse({}).success).toBe(false);
  });

  it('reads a failure only with the reason it was rejected', () => {
    // A failure names why; without a reason, or with another key, it is not one.
    expect(
      failValidationResultSchema.safeParse({
        errorReason: 'No card was chosen',
        result: false,
      }).success,
    ).toBe(true);
    expect(
      failValidationResultSchema.safeParse({ result: false }).success,
    ).toBe(false);
    expect(
      failValidationResultSchema.safeParse({
        errorReason: 'No card was chosen',
        extra: 1,
        result: false,
      }).success,
    ).toBe(false);
  });

  it('tells a pass from a failure by its result', () => {
    // Either shape is a validation result.
    expect(validationResultSchema.safeParse({ result: true }).success).toBe(
      true,
    );
    expect(
      validationResultSchema.safeParse({
        errorReason: 'No card was chosen',
        result: false,
      }).success,
    ).toBe(true);

    // A failure's reason does not make a pass, and a result of neither kind
    // is no validation result.
    expect(validationResultSchema.safeParse({ result: false }).success).toBe(
      false,
    );
    expect(validationResultSchema.safeParse({ result: 'maybe' }).success).toBe(
      false,
    );
  });
});
