import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoadState } from '../../shared/load-state/load-state';
import { PageHeader } from '../../shared/page-header/page-header';
import { TaskListItem } from '../../tasks/task';
import { TaskList } from '../../tasks/task-list/task-list';
import { TaskStore } from '../../tasks/task-store';
import { UserStore } from '../../users/user-store';
import { ProjectStore } from '../project-store';

@Component({
  selector: 'app-project-page',
  imports: [LoadState, PageHeader, RouterLink, TaskList],
  templateUrl: './project-page.html',
})
export class ProjectPage {
  readonly id = input.required<string>();

  private readonly taskStore = inject(TaskStore);
  private readonly projectStore = inject(ProjectStore);
  protected readonly userStore = inject(UserStore);
  private readonly stores = [this.taskStore, this.projectStore, this.userStore];

  protected readonly loading = computed(() => this.stores.some((store) => store.loading()));
  protected readonly errorMessage = computed(
    () => this.stores.map((store) => store.errorMessage()).find((message) => message) ?? null,
  );
  protected readonly project = computed(() => this.projectStore.byId(this.id()));
  protected readonly tasks = computed(() =>
    this.taskStore
      .tasks()
      .filter((task) => task.projectId === this.id())
      .map((task): TaskListItem => ({
        ...task,
        projectName: this.projectStore.nameOf(task.projectId),
        assigneeName: task.assigneeId && this.userStore.nameOf(task.assigneeId),
      })),
  );

  protected reload(): void {
    this.stores.forEach((store) => store.reload());
  }
}
