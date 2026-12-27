const TIMEOUT_MS = 10_000;

export class TimeoutError extends Error {}

// Firebase waits forever when offline, so a missing answer has to be turned into an error.
export function withTimeout<T>(promise: PromiseLike<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new TimeoutError()), TIMEOUT_MS);
    promise.then(resolve, reject).then(() => clearTimeout(timer));
  });
}
