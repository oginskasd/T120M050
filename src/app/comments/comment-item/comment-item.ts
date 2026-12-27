import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { Button } from '../../shared/button';
import { TaskComment } from '../task-comment';

@Component({
  selector: 'app-comment-item',
  imports: [Button, DatePipe],
  templateUrl: './comment-item.html',
  host: { class: 'flex items-start justify-between gap-4 px-5 py-4' },
})
export class CommentItem {
  readonly comment = input.required<TaskComment>();
  readonly authorName = input.required<string>();
  readonly canDelete = input.required<boolean>();
  readonly deleteRequested = output<void>();
}
