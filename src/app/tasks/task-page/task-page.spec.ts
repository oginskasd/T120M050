import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProjectStore } from '../../projects/project-store';
import { UserStore } from '../../users/user-store';
import { Task } from '../task';
import { TaskStore } from '../task-store';
import { TaskPage } from './task-page';

const TASK: Task = {
  id: 'task-01',
  title: 'Sukurti formą',
  description: 'Su paieška',
  projectId: 'project-01',
  status: 'in_progress',
  dueDate: '',
  assigneeId: 'user-1',
  ownerId: 'user-2',
  createdAt: Date.UTC(2026, 11, 4, 12),
};

describe('TaskPage', () => {
  let fixture: ComponentFixture<TaskPage>;
  let element: HTMLElement;
  const tasks = signal<Task[]>([]);
  const loading = signal(false);
  const errorMessage = signal<string | null>(null);
  const reload = vi.fn();
  const ready = { loading: signal(false), errorMessage: signal(null), reload: vi.fn() };

  beforeEach(async () => {
    tasks.set([TASK]);
    loading.set(false);
    errorMessage.set(null);
    reload.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: TaskStore,
          useValue: {
            ...{ tasks, loading, errorMessage, reload },
            byId: (id: string) => tasks().find((task) => task.id === id),
          },
        },
        {
          provide: ProjectStore,
          useValue: { ...ready, nameOf: (id: string) => `Projektas ${id}` },
        },
        { provide: UserStore, useValue: { ...ready, nameOf: (id: string) => `Vardas ${id}` } },
      ],
    });
    fixture = TestBed.createComponent(TaskPage);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('id', 'task-01');
    await fixture.whenStable();
  });

  it('shows the task with related names and a link to its project', () => {
    const details = element.querySelector('app-task-details')!;
    expect(details.textContent).toContain('Sukurti formą');
    expect(details.textContent).toContain('Su paieška');
    expect(details.textContent).toContain('Vykdoma');
    expect(details.textContent).toContain('Be termino');
    expect(details.textContent).toContain('Vardas user-1');
    expect(details.textContent).toContain('Vardas user-2');
    expect(details.textContent).toContain('2026-12-04');

    const link = details.querySelector('a')!;
    expect(link.textContent).toContain('Projektas project-01');
    expect(link.getAttribute('href')).toBe('/projects/project-01');
  });

  it('says that the task was not found, but only after loading', async () => {
    tasks.set([]);
    loading.set(true);
    await fixture.whenStable();
    expect(element.textContent).not.toContain('Užduotis nerasta');

    loading.set(false);
    await fixture.whenStable();
    expect(element.textContent).toContain('Užduotis nerasta');
    expect(element.querySelector('a[href="/tasks"]')).not.toBeNull();
  });
});
