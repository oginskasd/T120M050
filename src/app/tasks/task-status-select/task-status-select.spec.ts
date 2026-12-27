import { TestBed } from '@angular/core/testing';
import { TaskStatusSelect } from './task-status-select';

describe('TaskStatusSelect', () => {
  it('shows the current status and reports a new one', async () => {
    const changed = vi.fn();
    const fixture = TestBed.createComponent(TaskStatusSelect);
    fixture.componentRef.setInput('status', 'in_progress');
    fixture.componentInstance.status.subscribe(changed);
    await fixture.whenStable();

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    expect(Array.from(select.options).map((option) => option.text.trim())).toEqual([
      'Nauja',
      'Vykdoma',
      'Atlikta',
    ]);
    expect(select.value).toBe('in_progress');
    expect(changed).not.toHaveBeenCalled();

    select.value = 'done';
    select.dispatchEvent(new Event('input'));
    expect(changed).toHaveBeenCalledExactlyOnceWith('done');

    // The store rolled the change back.
    fixture.componentRef.setInput('status', 'todo');
    await fixture.whenStable();
    expect(select.value).toBe('todo');
  });
});
