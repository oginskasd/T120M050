import { Component, input } from '@angular/core';
import { TaskListItem } from '../task';
import { TaskCard } from '../task-card/task-card';

@Component({
  selector: 'app-task-list',
  imports: [TaskCard],
  template: `
    <ul class="divide-y divide-slate-200 rounded-xl bg-white shadow-sm">
      @for (task of tasks(); track task.id) {
        <li><app-task-card [task]="task" /></li>
      }
    </ul>
  `,
})
export class TaskList {
  readonly tasks = input.required<TaskListItem[]>();
}
