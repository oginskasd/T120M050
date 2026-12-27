import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TaskListItem } from '../task';
import { TaskStatusBadge } from '../task-status-badge/task-status-badge';

@Component({
  selector: 'app-task-card',
  imports: [RouterLink, TaskStatusBadge],
  templateUrl: './task-card.html',
  host: { class: 'grid gap-x-6 gap-y-2 px-5 py-4 md:grid-cols-[1fr_15rem_6rem] md:items-center' },
})
export class TaskCard {
  readonly task = input.required<TaskListItem>();
}
