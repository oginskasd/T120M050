import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthStore } from '../../auth/auth-store';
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
  const add = vi.fn<TaskStore['add']>();
  const ready = { loading: signal(false), errorMessage: signal(null), reload: vi.fn() };

  beforeEach(async () => {
    tasks.set([TASK]);
    loading.set(false);
    errorMessage.set(null);
    reload.mockReset();
    add.mockReset().mockResolvedValue();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthStore, useValue: { user: signal({ uid: 'user-2' }) } },
        {
          provide: TaskStore,
          useValue: {
            ...{ tasks, loading, errorMessage, reload, add },
            byId: (id: string) => tasks().find((task) => task.id === id),
          },
        },
        {
          provide: ProjectStore,
          useValue: {
            ...ready,
            projects: signal([{ id: 'project-01', name: 'Svetainė' }]),
            nameOf: (id: string) => `Projektas ${id}`,
          },
        },
        {
          provide: UserStore,
          useValue: { ...ready, users: signal([]), nameOf: (id: string) => `Vardas ${id}` },
        },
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

  it('says that a new task was saved until the form is opened again', async () => {
    const openForm = element.querySelector<HTMLButtonElement>('app-page-header button')!;
    expect(openForm.textContent?.trim()).toBe('Nauja užduotis');
    openForm.click();
    const dialog = element.querySelector('dialog')!;
    expect(dialog.open).toBe(true);

    const title = dialog.querySelector('input')!;
    title.value = 'Nauja';
    title.dispatchEvent(new Event('input'));
    const project = dialog.querySelector('select')!;
    project.value = 'project-01';
    project.dispatchEvent(new Event('input'));
    dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

    await vi.waitFor(() =>
      expect(element.querySelector('[role="status"]')?.textContent).toBe('Užduotis išsaugota'),
    );
    expect(add).toHaveBeenCalledTimes(1);

    openForm.click();
    await fixture.whenStable();
    expect(element.querySelector('[role="status"]')).toBeNull();
  });

  it('filters the tasks with the controls above the list', async () => {
    const bar = element.querySelector('app-task-filter-bar')!;
    const labels = Array.from(bar.querySelectorAll('label'));
    const controls = labels.map((label) =>
      label.querySelector<HTMLSelectElement>('input, select')!,
    );
    expect(labels.map((label) => label.querySelector('span')?.textContent)).toEqual([
      'Paieška',
      'Projektas',
      'Būsena',
      'Rodyti',
      'Rikiuoti',
    ]);
    expect(controls.slice(1).map((select) => select.selectedOptions[0].text.trim())).toEqual([
      'Visi projektai',
      'Visos būsenos',
      'Visos užduotys',
      'Naujausios viršuje',
    ]);

    async function choose(index: number, value: string): Promise<string[]> {
      controls[index].value = value;
      controls[index].dispatchEvent(new Event('input'));
      await fixture.whenStable();
      const links = Array.from(element.querySelectorAll('app-task-card a'));
      return links.map((link) => link.textContent!.trim());
    }

    tasks.set([
      TASK,
      { ...TASK, id: 'task-02', title: 'Kito žmogaus', ownerId: 'user-1', projectId: 'project-02' },
    ]);
    expect(await choose(3, 'created')).toEqual(['Sukurti formą']);
    expect(await choose(3, 'all')).toEqual(['Sukurti formą', 'Kito žmogaus']);
    expect(await choose(1, 'project-01')).toEqual(['Sukurti formą']);
    expect(await choose(0, 'kito')).toEqual([]);
    expect(element.textContent).toContain('Pagal pasirinktus filtrus užduočių nerasta');
    expect(element.textContent).not.toContain('Užduočių dar nėra');
  });
});
