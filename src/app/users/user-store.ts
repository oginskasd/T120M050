import { computed, EnvironmentInjector, inject, Service } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AuthStore } from '../auth/auth-store';
import { errorMessage } from '../shared/error-message';
import { liveList } from '../shared/live-list';
import { User } from './user';

@Service()
export class UserStore {
  private readonly injector = inject(EnvironmentInjector);
  private readonly authStore = inject(AuthStore);

  // Without a user the params are undefined, so nothing is requested.
  private readonly usersResource = rxResource({
    params: () => this.authStore.user()?.uid,
    stream: () => liveList<User>(this.injector, 'users'),
  });

  // Reading the value of a failed resource throws, so check it first.
  readonly users = computed(() =>
    this.usersResource.hasValue()
      ? [...this.usersResource.value()].sort((a, b) => a.name.localeCompare(b.name, 'lt'))
      : [],
  );
  readonly loading = this.usersResource.isLoading;
  readonly errorMessage = computed(() => {
    const error = this.usersResource.error();
    return error ? errorMessage(error) : null;
  });

  nameOf(id: string): string {
    return this.users().find((user) => user.id === id)?.name ?? 'Nežinomas naudotojas';
  }

  reload(): void {
    this.usersResource.reload();
  }
}
