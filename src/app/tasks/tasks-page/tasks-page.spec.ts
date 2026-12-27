import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProjectStore } from '../../projects/project-store';
import { UserStore } from '../../users/user-store';
import { Task } from '../task';
import { TaskStore } from '../task-store';
import { TasksPage } from './tasks-page';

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

describe('TasksPage', () => {
  let fixture: ComponentFixture<TasksPage>;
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
    fixture = TestBed.createComponent(TasksPage);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('lists the tasks with the names of their projects and assignees', () => {
    const cards = element.querySelectorAll('app-task-card');
    expect(cards.length).toBe(1);
    expect(cards[0].textContent).toContain('Sukurti formą');
    expect(cards[0].textContent).toContain('Projektas project-01');
    expect(cards[0].textContent).toContain('Vardas user-1');
  });

  it('shows new tasks as soon as the store has them', async () => {
    tasks.set([{ ...TASK, id: 'task-02', title: 'Nauja iš kito lango' }, TASK]);
    await fixture.whenStable();

    expect(element.querySelectorAll('app-task-card').length).toBe(2);
    expect(element.textContent).toContain('Nauja iš kito lango');
  });

  it('shows the loading, failed and empty states', async () => {
    tasks.set([]);
    await fixture.whenStable();
    expect(element.textContent).toContain('Užduočių dar nėra');

    loading.set(true);
    await fixture.whenStable();
    expect(element.textContent).toContain('Kraunama…');
    expect(element.textContent).not.toContain('Užduočių dar nėra');

    loading.set(false);
    errorMessage.set('Nėra ryšio.');
    await fixture.whenStable();
    expect(element.textContent).toContain('Nepavyko užkrauti duomenų. Nėra ryšio.');

    element.querySelector<HTMLButtonElement>('app-load-state button')!.click();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
