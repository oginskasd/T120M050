import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthStore } from '../../auth/auth-store';
import { Task } from '../../tasks/task';
import { TaskStore } from '../../tasks/task-store';
import { UserStore } from '../../users/user-store';
import { Project } from '../project';
import { ProjectStore } from '../project-store';
import { ProjectPage } from './project-page';

const PROJECT: Project = {
  id: 'project-01',
  name: 'Bibliotekos svetainė',
  description: 'Nauja svetainė',
  ownerId: 'user-2',
  createdAt: 1,
};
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

describe('ProjectPage', () => {
  let fixture: ComponentFixture<ProjectPage>;
  let element: HTMLElement;
  const tasks = signal<Task[]>([]);
  const user = signal({ uid: 'user-2' });
  const add = vi.fn<TaskStore['add']>();
  const update = vi.fn<ProjectStore['update']>();

  beforeEach(async () => {
    tasks.set([TASK, { ...TASK, id: 'task-02', title: 'Kito projekto', projectId: 'project-02' }]);
    user.set({ uid: 'user-2' });
    add.mockReset().mockResolvedValue();
    update.mockReset().mockResolvedValue();
    const ready = { loading: signal(false), errorMessage: signal(null), reload: vi.fn() };
    const byId = (id: string) => (id === PROJECT.id ? PROJECT : undefined);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthStore, useValue: { user } },
        { provide: TaskStore, useValue: { ...ready, tasks, add } },
        {
          provide: ProjectStore,
          useValue: {
            ...{ ...ready, byId, update },
            projects: signal([PROJECT]),
            nameOf: () => PROJECT.name,
          },
        },
        {
          provide: UserStore,
          useValue: { ...ready, users: signal([]), nameOf: (id: string) => `Vardas ${id}` },
        },
      ],
    });
    fixture = TestBed.createComponent(ProjectPage);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('id', 'project-01');
    await fixture.whenStable();
  });

  function getButton(text: string): HTMLButtonElement | undefined {
    const buttons = Array.from(element.querySelectorAll('button'));
    return buttons.find((button) => button.textContent?.trim() === text);
  }

  it('shows the project with only its own tasks', () => {
    expect(element.querySelector('h1')?.textContent).toBe('Bibliotekos svetainė');
    expect(element.textContent).toContain('Nauja svetainė');
    expect(element.textContent).toContain('Vardas user-2');
    expect(element.querySelectorAll('app-task-card').length).toBe(1);
    expect(element.textContent).toContain('Sukurti formą');
    expect(element.textContent).not.toContain('Kito projekto');
  });

  it('shows a message when the project has no tasks', async () => {
    tasks.set([]);
    await fixture.whenStable();

    expect(element.querySelector('h1')?.textContent).toBe('Bibliotekos svetainė');
    expect(element.textContent).toContain('Šiame projekte užduočių dar nėra');
  });

  it('says that the project was not found', async () => {
    fixture.componentRef.setInput('id', 'nera');
    await fixture.whenStable();

    expect(element.textContent).toContain('Projektas nerastas');
    expect(element.querySelector('app-page-header button')).toBeNull();
    expect(element.textContent).not.toContain('užduočių dar nėra');
    expect(element.querySelector('a[href="/projects"]')).not.toBeNull();
  });

  it('creates a task in this project', async () => {
    getButton('Nauja užduotis')!.click();
    await fixture.whenStable();
    const dialog = element.querySelector<HTMLDialogElement>('app-task-form dialog')!;
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('select')!.value).toBe('project-01');

    const title = dialog.querySelector('input')!;
    title.value = 'Nauja';
    title.dispatchEvent(new Event('input'));
    dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

    await vi.waitFor(() =>
      expect(element.querySelector('[role="status"]')?.textContent).toBe('Užduotis išsaugota'),
    );
    expect(add).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ title: 'Nauja', projectId: 'project-01' }),
    );
  });

  it('lets only the owner edit the project', async () => {
    getButton('Redaguoti')!.click();
    await fixture.whenStable();
    const dialog = element.querySelector<HTMLDialogElement>('app-project-form dialog')!;
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('input')!.value).toBe('Bibliotekos svetainė');

    dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await vi.waitFor(() =>
      expect(element.querySelector('[role="status"]')?.textContent).toBe('Projektas išsaugotas'),
    );
    expect(update).toHaveBeenCalledTimes(1);

    user.set({ uid: 'user-1' });
    await fixture.whenStable();
    expect(getButton('Redaguoti')).toBeUndefined();
    expect(getButton('Nauja užduotis')).toBeDefined();
  });
});
