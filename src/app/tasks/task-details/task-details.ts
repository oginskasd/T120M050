import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Task } from '../task';
import { TaskStatusBadge } from '../task-status-badge/task-status-badge';

@Component({
  selector: 'app-task-details',
  imports: [DatePipe, RouterLink, TaskStatusBadge],
  templateUrl: './task-details.html',
  host: { class: 'block rounded-xl bg-white p-6 shadow-sm' },
})
export class TaskDetails {
  readonly task = input.required<Task>();
  readonly projectName = input.required<string>();
  readonly assigneeName = input.required<string>();
  readonly ownerName = input.required<string>();
}
