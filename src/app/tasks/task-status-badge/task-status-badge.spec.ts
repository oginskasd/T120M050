import { TestBed } from '@angular/core/testing';
import { TaskStatus } from '../task';
import { TaskStatusBadge } from './task-status-badge';

describe('TaskStatusBadge', () => {
  it.each<[TaskStatus, string]>([
    ['todo', 'Nauja'],
    ['in_progress', 'Vykdoma'],
    ['done', 'Atlikta'],
  ])('shows the status %s as "%s"', async (status, label) => {
    const fixture = TestBed.createComponent(TaskStatusBadge);
    fixture.componentRef.setInput('status', status);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toBe(label);
  });
});
