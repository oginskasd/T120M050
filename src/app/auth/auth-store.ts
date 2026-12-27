import { EnvironmentInjector, inject, runInInjectionContext, Service } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  Auth,
  authState,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from '@angular/fire/auth';
import { Database, ref, set } from '@angular/fire/database';
import { withTimeout } from '../shared/with-timeout';

@Service()
export class AuthStore {
  private readonly auth = inject(Auth);
  private readonly database = inject(Database);
  private readonly injector = inject(EnvironmentInjector);

  // undefined: not known yet, null: signed out
  readonly user = toSignal(authState(this.auth));

  async register(email: string, password: string, name: string): Promise<void> {
    // If only saving the name failed, the account already exists, so trying again just saves the name.
    let user = this.auth.currentUser;
    if (user?.email !== email.toLowerCase()) {
      ({ user } = await runInInjectionContext(this.injector, () =>
        createUserWithEmailAndPassword(this.auth, email, password),
      ));
    }
    await withTimeout(
      runInInjectionContext(this.injector, () =>
        set(ref(this.database, `users/${user.uid}`), { name }),
      ),
    );
  }

  async login(email: string, password: string): Promise<void> {
    await runInInjectionContext(this.injector, () =>
      signInWithEmailAndPassword(this.auth, email, password),
    );
  }

  async logout(): Promise<void> {
    await runInInjectionContext(this.injector, () => signOut(this.auth));
  }
}
