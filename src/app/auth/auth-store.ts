import { EnvironmentInjector, inject, runInInjectionContext, Service } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  Auth,
  authState,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from '@angular/fire/auth';

@Service()
export class AuthStore {
  private readonly auth = inject(Auth);
  private readonly injector = inject(EnvironmentInjector);

  // undefined: not known yet, null: signed out
  readonly user = toSignal(authState(this.auth));

  async register(email: string, password: string): Promise<void> {
    await runInInjectionContext(this.injector, () =>
      createUserWithEmailAndPassword(this.auth, email, password),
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
