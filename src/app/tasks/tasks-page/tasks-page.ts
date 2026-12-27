import { Component, computed, inject, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { AuthStore } from '../../auth/auth-store';
import { ProjectStore } from '../../projects/project-store';
import { Button } from '../../shared/button';
import { LoadState } from '../../shared/load-state/load-state';
import { Message } from '../../shared/message/message';
import { PageHeader } from '../../shared/page-header/page-header';
import { UserStore } from '../../users/user-store';
import { TaskListItem } from '../task';
import { TaskFilterBar } from '../task-filter-bar/task-filter-bar';
import { DEFAULT_FILTERS, filterTasks } from '../task-filters';
import { TaskForm } from '../task-form/task-form';
import { TaskList } from '../task-list/task-list';
import { TaskStore } from '../task-store';

@Component({
  selector: 'app-tasks-page',
  imports: [Button, LoadState, Message, PageHeader, TaskFilterBar, TaskForm, TaskList],
  templateUrl: './tasks-page.html',
})
export class TasksPage {
  private readonly authStore = inject(AuthStore);
  private readonly taskStore = inject(TaskStore);
  protected readonly projectStore = inject(ProjectStore);
  private readonly userStore = inject(UserStore);
  private readonly stores = [this.taskStore, this.projectStore, this.userStore];

  protected readonly loading = computed(() => this.stores.some((store) => store.loading()));
  protected readonly errorMessage = computed(
    () => this.stores.map((store) => store.errorMessage()).find((message) => message) ?? null,
  );
  protected readonly taskSaved = signal(false);
  protected readonly filters = form(signal(DEFAULT_FILTERS));
  protected readonly tasks = computed(() =>
    filterTasks(this.taskStore.tasks(), this.filters().value(), this.authStore.user()?.uid).map(
      (task): TaskListItem => ({
        ...task,
        projectName: this.projectStore.nameOf(task.projectId),
        assigneeName: task.assigneeId && this.userStore.nameOf(task.assigneeId),
      }),
    ),
  );

  protected readonly emptyText = computed(() => {
    if (this.tasks().length) {
      return null;
    }
    return this.taskStore.tasks().length
      ? 'Pagal pasirinktus filtrus užduočių nerasta'
      : 'Užduočių dar nėra';
  });

  protected reload(): void {
    this.stores.forEach((store) => store.reload());
  }
}
