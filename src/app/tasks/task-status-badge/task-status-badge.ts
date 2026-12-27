import { Component, computed, input } from '@angular/core';
import { TASK_STATUS_LABELS, TaskStatus } from '../task';

const COLORS: Record<TaskStatus, string> = {
  todo: 'bg-slate-200 text-slate-800',
  in_progress: 'bg-amber-100 text-amber-900',
  done: 'bg-green-100 text-green-900',
};

@Component({
  selector: 'app-task-status-badge',
  template: '{{ label() }}',
  host: {
    class: 'inline-block rounded-full px-3 py-1 text-sm font-medium',
    '[class]': 'color()',
  },
})
export class TaskStatusBadge {
  readonly status = input.required<TaskStatus>();

  protected readonly label = computed(() => TASK_STATUS_LABELS[this.status()]);
  protected readonly color = computed(() => COLORS[this.status()]);
}
