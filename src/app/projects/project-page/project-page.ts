import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStore } from '../../auth/auth-store';
import { Button } from '../../shared/button';
import { LoadState } from '../../shared/load-state/load-state';
import { Message } from '../../shared/message/message';
import { PageHeader } from '../../shared/page-header/page-header';
import { TaskListItem } from '../../tasks/task';
import { TaskForm } from '../../tasks/task-form/task-form';
import { TaskList } from '../../tasks/task-list/task-list';
import { TaskStore } from '../../tasks/task-store';
import { UserStore } from '../../users/user-store';
import { ProjectForm } from '../project-form/project-form';
import { ProjectStore } from '../project-store';

@Component({
  selector: 'app-project-page',
  imports: [Button, LoadState, Message, PageHeader, ProjectForm, RouterLink, TaskForm, TaskList],
  templateUrl: './project-page.html',
})
export class ProjectPage {
  readonly id = input.required<string>();

  private readonly authStore = inject(AuthStore);
  private readonly taskStore = inject(TaskStore);
  private readonly projectStore = inject(ProjectStore);
  protected readonly userStore = inject(UserStore);
  private readonly stores = [this.taskStore, this.projectStore, this.userStore];

  protected readonly loading = computed(() => this.stores.some((store) => store.loading()));
  protected readonly errorMessage = computed(
    () => this.stores.map((store) => store.errorMessage()).find((message) => message) ?? null,
  );
  protected readonly savedText = signal<string | null>(null);
  protected readonly project = computed(() => this.projectStore.byId(this.id()));
  protected readonly isOwner = computed(() => {
    const project = this.project();
    return !!project && project.ownerId === this.authStore.user()?.uid;
  });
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
