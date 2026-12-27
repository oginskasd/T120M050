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
import { Project, ProjectDraft } from './project';

@Service()
export class ProjectStore {
  private readonly database = inject(Database);
  private readonly injector = inject(EnvironmentInjector);
  private readonly authStore = inject(AuthStore);

  private readonly projectsResource = rxResource({
    params: () => this.authStore.user()?.uid,
    stream: () => liveList<Project>(this.injector, 'projects'),
  });

  // Newest first.
  readonly projects = computed(() =>
    this.projectsResource.hasValue()
      ? [...this.projectsResource.value()].sort((a, b) => b.createdAt - a.createdAt)
      : [],
  );
  // Without a user nothing is known yet, for example for a moment after logging out.
  readonly loading = computed(() => !this.authStore.user() || this.projectsResource.isLoading());
  readonly errorMessage = computed(() => {
    const error = this.projectsResource.error();
    return error ? errorMessage(error) : null;
  });

  byId(id: string): Project | undefined {
    return this.projects().find((project) => project.id === id);
  }

  nameOf(id: string): string {
    return this.byId(id)?.name ?? 'Nežinomas projektas';
  }

  add(draft: ProjectDraft): Promise<void> {
    const ownerId = this.authStore.user()?.uid;
    return this.write(() =>
      push(ref(this.database, 'projects'), { ...draft, ownerId, createdAt: serverTimestamp() }),
    );
  }

  update(id: string, draft: ProjectDraft): Promise<void> {
    return this.write(() => update(ref(this.database, `projects/${id}`), draft));
  }

  reload(): void {
    this.projectsResource.reload();
  }

  private async write(action: () => PromiseLike<unknown>): Promise<void> {
    await withTimeout(runInInjectionContext(this.injector, action));
  }
}
