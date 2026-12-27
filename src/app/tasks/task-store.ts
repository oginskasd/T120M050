import { computed, EnvironmentInjector, inject, Service } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AuthStore } from '../auth/auth-store';
import { errorMessage } from '../shared/error-message';
import { liveList } from '../shared/live-list';
import { Task } from './task';

@Service()
export class TaskStore {
  private readonly injector = inject(EnvironmentInjector);
  private readonly authStore = inject(AuthStore);

  private readonly tasksResource = rxResource({
    params: () => this.authStore.user()?.uid,
    stream: () => liveList<Task>(this.injector, 'tasks'),
  });

  // Newest first.
  readonly tasks = computed(() =>
    this.tasksResource.hasValue()
      ? [...this.tasksResource.value()].sort((a, b) => b.createdAt - a.createdAt)
      : [],
  );
  readonly loading = this.tasksResource.isLoading;
  readonly errorMessage = computed(() => {
    const error = this.tasksResource.error();
    return error ? errorMessage(error) : null;
  });

  byId(id: string): Task | undefined {
    return this.tasks().find((task) => task.id === id);
  }

  reload(): void {
    this.tasksResource.reload();
  }
}
