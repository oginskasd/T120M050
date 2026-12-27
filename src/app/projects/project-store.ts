import { computed, EnvironmentInjector, inject, Service } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AuthStore } from '../auth/auth-store';
import { errorMessage } from '../shared/error-message';
import { liveList } from '../shared/live-list';
import { Project } from './project';

@Service()
export class ProjectStore {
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
  readonly loading = this.projectsResource.isLoading;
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

  reload(): void {
    this.projectsResource.reload();
  }
}
