const TIMEOUT_MS = 10_000;

export class TimeoutError extends Error {}

// Giving up does not cancel a write: Firebase still sends it when the connection is back.
export class WriteTimeoutError extends TimeoutError {}

// Firebase waits forever when offline, so a missing answer has to be turned into an error.
export function withTimeout<T>(promise: PromiseLike<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new WriteTimeoutError()), TIMEOUT_MS);
    promise.then(resolve, reject).then(() => clearTimeout(timer));
  });
}
