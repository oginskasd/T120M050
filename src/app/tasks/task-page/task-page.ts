import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectStore } from '../../projects/project-store';
import { LoadState } from '../../shared/load-state/load-state';
import { PageHeader } from '../../shared/page-header/page-header';
import { UserStore } from '../../users/user-store';
import { TaskDetails } from '../task-details/task-details';
import { TaskStore } from '../task-store';

@Component({
  selector: 'app-task-page',
  imports: [LoadState, PageHeader, RouterLink, TaskDetails],
  templateUrl: './task-page.html',
})
export class TaskPage {
  readonly id = input.required<string>();

  private readonly taskStore = inject(TaskStore);
  protected readonly projectStore = inject(ProjectStore);
  protected readonly userStore = inject(UserStore);
  private readonly stores = [this.taskStore, this.projectStore, this.userStore];

  protected readonly loading = computed(() => this.stores.some((store) => store.loading()));
  protected readonly errorMessage = computed(
    () => this.stores.map((store) => store.errorMessage()).find((message) => message) ?? null,
  );
  protected readonly task = computed(() => this.taskStore.byId(this.id()));

  protected reload(): void {
    this.stores.forEach((store) => store.reload());
  }
}
