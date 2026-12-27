import {
  computed,
  EnvironmentInjector,
  inject,
  runInInjectionContext,
  Service,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Database, push, ref, serverTimestamp, update } from '@angular/fire/database';
import { AuthStore } from '../auth/auth-store';
import { errorMessage } from '../shared/error-message';
import { liveList } from '../shared/live-list';
import { withTimeout } from '../shared/with-timeout';
import { Task, TaskDraft, TaskStatus } from './task';

@Service()
export class TaskStore {
  private readonly database = inject(Database);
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
  // Without a user nothing is known yet, for example for a moment after logging out.
  readonly loading = computed(() => !this.authStore.user() || this.tasksResource.isLoading());
  readonly errorMessage = computed(() => {
    const error = this.tasksResource.error();
    return error ? errorMessage(error) : null;
  });

  byId(id: string): Task | undefined {
    return this.tasks().find((task) => task.id === id);
  }

  add(draft: TaskDraft): Promise<void> {
    const ownerId = this.authStore.user()?.uid;
    return this.write(() =>
      push(ref(this.database, 'tasks'), { ...draft, ownerId, createdAt: serverTimestamp() }),
    );
  }

  update(id: string, draft: TaskDraft): Promise<void> {
    return this.write(() => update(ref(this.database, `tasks/${id}`), draft));
  }

  setStatus(id: string, status: TaskStatus): Promise<void> {
    return this.write(() => update(ref(this.database, `tasks/${id}`), { status }));
  }

  // One write for both branches: either the task and its comments go, or neither does.
  remove(id: string): Promise<void> {
    return this.write(() =>
      update(ref(this.database), { [`tasks/${id}`]: null, [`comments/${id}`]: null }),
    );
  }

  reload(): void {
    this.tasksResource.reload();
  }

  private async write(action: () => PromiseLike<unknown>): Promise<void> {
    await withTimeout(runInInjectionContext(this.injector, action));
  }
}
