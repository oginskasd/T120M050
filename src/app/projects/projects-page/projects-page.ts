import { Component, computed, inject } from '@angular/core';
import { LoadState } from '../../shared/load-state/load-state';
import { PageHeader } from '../../shared/page-header/page-header';
import { TaskStore } from '../../tasks/task-store';
import { UserStore } from '../../users/user-store';
import { ProjectCard } from '../project-card/project-card';
import { ProjectStore } from '../project-store';

@Component({
  selector: 'app-projects-page',
  imports: [LoadState, PageHeader, ProjectCard],
  templateUrl: './projects-page.html',
})
export class ProjectsPage {
  private readonly taskStore = inject(TaskStore);
  private readonly projectStore = inject(ProjectStore);
  private readonly userStore = inject(UserStore);
  private readonly stores = [this.taskStore, this.projectStore, this.userStore];

  protected readonly loading = computed(() => this.stores.some((store) => store.loading()));
  protected readonly errorMessage = computed(
    () => this.stores.map((store) => store.errorMessage()).find((message) => message) ?? null,
  );
  protected readonly projects = computed(() =>
    this.projectStore.projects().map((project) => ({
      project,
      ownerName: this.userStore.nameOf(project.ownerId),
      taskCount: this.taskStore.tasks().filter((task) => task.projectId === project.id).length,
    })),
  );

  protected reload(): void {
    this.stores.forEach((store) => store.reload());
  }
}
