import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TaskListItem } from '../task';
import { TaskCard } from './task-card';

const TASK: TaskListItem = {
  id: 'task-01',
  title: 'Sukurti formą',
  description: '',
  projectId: 'project-01',
  projectName: 'Bibliotekos svetainė',
  status: 'in_progress',
  dueDate: '2027-01-15',
  assigneeId: 'user-1',
  assigneeName: 'Tomas Kazlauskas',
  ownerId: 'user-2',
  createdAt: 1,
};

describe('TaskCard', () => {
  async function render(task: TaskListItem): Promise<HTMLElement> {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(TaskCard);
    fixture.componentRef.setInput('task', task);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it('links to the task and shows related names instead of keys', async () => {
    const element = await render(TASK);

    expect(element.querySelector('a')?.getAttribute('href')).toBe('/tasks/task-01');
    expect(element.textContent).toContain('Sukurti formą');
    expect(element.textContent).toContain('Bibliotekos svetainė');
    expect(element.textContent).toContain('Tomas Kazlauskas');
    expect(element.textContent).toContain('2027-01-15');
    expect(element.textContent).toContain('Vykdoma');
    expect(element.textContent).not.toMatch(/project-01|user-1|user-2/);
  });

  it('says when there is no assignee and no due date', async () => {
    const element = await render({ ...TASK, assigneeId: '', assigneeName: '', dueDate: '' });

    expect(element.textContent).toContain('Nepriskirta');
    expect(element.textContent).toContain('Be termino');
  });
});
