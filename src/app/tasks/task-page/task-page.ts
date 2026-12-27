import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthStore } from '../../auth/auth-store';
import { CommentList } from '../../comments/comment-list/comment-list';
import { ProjectStore } from '../../projects/project-store';
import { Button } from '../../shared/button';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { errorMessage } from '../../shared/error-message';
import { LoadState } from '../../shared/load-state/load-state';
import { Message } from '../../shared/message/message';
import { PageHeader } from '../../shared/page-header/page-header';
import { UserStore } from '../../users/user-store';
import { TaskStatus } from '../task';
import { TaskDetails } from '../task-details/task-details';
import { TaskForm } from '../task-form/task-form';
import { TaskStatusSelect } from '../task-status-select/task-status-select';
import { TaskStore } from '../task-store';

@Component({
  selector: 'app-task-page',
  imports: [
    Button,
    CommentList,
    ConfirmDialog,
    LoadState,
    Message,
    PageHeader,
    RouterLink,
    TaskDetails,
    TaskForm,
    TaskStatusSelect,
  ],
  templateUrl: './task-page.html',
})
export class TaskPage {
  readonly id = input.required<string>();

  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly taskStore = inject(TaskStore);
  protected readonly projectStore = inject(ProjectStore);
  protected readonly userStore = inject(UserStore);
  private readonly stores = [this.taskStore, this.projectStore, this.userStore];

  protected readonly taskSaved = signal(false);
  protected readonly saveError = signal<string | null>(null);
  protected readonly deleting = signal(false);
  protected readonly deleteError = signal<string | null>(null);

  // The live list drops a task before its removal is confirmed, so until then it is not "not found".
  protected readonly loading = computed(
    () => this.deleting() || this.stores.some((store) => store.loading()),
  );
  protected readonly errorMessage = computed(
    () => this.stores.map((store) => store.errorMessage()).find((message) => message) ?? null,
  );
  protected readonly task = computed(() => this.taskStore.byId(this.id()));
  protected readonly isOwner = computed(() => {
    const task = this.task();
    return !!task && task.ownerId === this.authStore.user()?.uid;
  });

  protected async setStatus(status: TaskStatus): Promise<void> {
    this.clearResult();
    try {
      await this.taskStore.setStatus(this.id(), status);
      this.taskSaved.set(true);
    } catch (error) {
      this.saveError.set(errorMessage(error));
    }
  }

  protected async remove(): Promise<void> {
    this.deleteError.set(null);
    this.deleting.set(true);
    try {
      await this.taskStore.remove(this.id());
      await this.router.navigateByUrl('/tasks');
    } catch (error) {
      this.deleteError.set(errorMessage(error));
    } finally {
      this.deleting.set(false);
    }
  }

  protected clearResult(): void {
    this.taskSaved.set(false);
    this.saveError.set(null);
  }

  protected reload(): void {
    this.stores.forEach((store) => store.reload());
  }
}
