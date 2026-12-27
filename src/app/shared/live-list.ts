import { EnvironmentInjector, inject, runInInjectionContext } from '@angular/core';
import { Database, listVal, ref } from '@angular/fire/database';
import { Observable, throwError, timeout } from 'rxjs';
import { TimeoutError } from './with-timeout';

const FIRST_VALUE_MS = 10_000;

// Emits the records under the path now and again after every change, each with its key as the id.
// Firebase waits forever when offline, so a missing first value has to be turned into an error.
export function liveList<T>(injector: EnvironmentInjector, path: string): Observable<T[]> {
  return runInInjectionContext(injector, () =>
    listVal<T>(ref(inject(Database), path), { keyField: 'id' }),
  ).pipe(timeout({ first: FIRST_VALUE_MS, with: () => throwError(() => new TimeoutError()) }));
}
