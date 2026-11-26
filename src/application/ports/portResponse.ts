/**
 * The response from a successful port operation.
 */
export interface PortSuccessResponse<T> {
  /** The operation succeeded. */
  result: true;
  /** What it answered. */
  data: T;
}

/**
 * The response from a failed port operation.
 */
export interface PortFailureResponse {
  /** The operation failed. */
  result: false;
  /** What went wrong, in the adapter's own words. */
  errorReason: string;
}

/**
 * The response from a port operation.
 */
export type PortResponse<T> = PortSuccessResponse<T> | PortFailureResponse;
