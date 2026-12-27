import { Component, computed, inject } from '@angular/core';
import { ProjectStore } from '../../projects/project-store';
import { LoadState } from '../../shared/load-state/load-state';
import { PageHeader } from '../../shared/page-header/page-header';
import { UserStore } from '../../users/user-store';
import { TaskListItem } from '../task';
import { TaskList } from '../task-list/task-list';
import { TaskStore } from '../task-store';

@Component({
  selector: 'app-tasks-page',
  imports: [LoadState, PageHeader, TaskList],
  templateUrl: './tasks-page.html',
})
export class TasksPage {
  private readonly taskStore = inject(TaskStore);
  private readonly projectStore = inject(ProjectStore);
  private readonly userStore = inject(UserStore);
  private readonly stores = [this.taskStore, this.projectStore, this.userStore];

  protected readonly loading = computed(() => this.stores.some((store) => store.loading()));
  protected readonly errorMessage = computed(
    () => this.stores.map((store) => store.errorMessage()).find((message) => message) ?? null,
  );
  protected readonly tasks = computed(() =>
    this.taskStore.tasks().map((task): TaskListItem => ({
      ...task,
      projectName: this.projectStore.nameOf(task.projectId),
      assigneeName: task.assigneeId && this.userStore.nameOf(task.assigneeId),
    })),
  );

  protected reload(): void {
    this.stores.forEach((store) => store.reload());
  }
}
