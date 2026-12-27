import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { AuthStore } from '../../auth/auth-store';
import { CommentStore } from '../../comments/comment-store';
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
  const user = signal({ uid: 'user-2' });
  const update = vi.fn<TaskStore['update']>();
  const setStatus = vi.fn<TaskStore['setStatus']>();
  const remove = vi.fn<TaskStore['remove']>();
  const list = vi.fn<CommentStore['list']>(() => of([]));
  let navigate: ReturnType<typeof vi.spyOn>;
  const ready = { loading: signal(false), errorMessage: signal(null), reload: vi.fn() };

  beforeEach(async () => {
    tasks.set([TASK]);
    loading.set(false);
    errorMessage.set(null);
    reload.mockReset();
    user.set({ uid: 'user-2' });
    update.mockReset().mockResolvedValue();
    setStatus.mockReset().mockResolvedValue();
    remove.mockReset().mockResolvedValue();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthStore, useValue: { user } },
        { provide: CommentStore, useValue: { list } },
        {
          provide: TaskStore,
          useValue: {
            ...{ tasks, loading, errorMessage, reload, update, setStatus, remove },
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
          useValue: {
            ...ready,
            users: signal([{ id: 'user-1', name: 'Tomas' }]),
            nameOf: (id: string) => `Vardas ${id}`,
          },
        },
      ],
    });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(TaskPage);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('id', 'task-01');
    await fixture.whenStable();
  });

  function getButton(text: string, parent: ParentNode = element): HTMLButtonElement | undefined {
    const buttons = Array.from(parent.querySelectorAll('button'));
    return buttons.find((button) => button.textContent?.trim() === text);
  }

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

    expect(list).toHaveBeenCalledWith('task-01');
    expect(element.querySelector('app-comment-list')?.textContent).toContain('Komentarų dar nėra');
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

  it('lets only the owner change the task', async () => {
    expect(getButton('Redaguoti')).toBeDefined();
    expect(getButton('Pašalinti')).toBeDefined();
    expect(element.querySelector('app-task-status-select')).not.toBeNull();
    expect(element.textContent).not.toContain('gali tik užduoties autorius');

    user.set({ uid: 'user-1' });
    await fixture.whenStable();

    expect(getButton('Redaguoti')).toBeUndefined();
    expect(getButton('Pašalinti', element.querySelector('app-page-header')!)).toBeUndefined();
    expect(element.querySelector('app-task-status-select')).toBeNull();
    expect(element.textContent).toContain('Keisti ir šalinti gali tik užduoties autorius.');
  });

  it('edits the task in the form', async () => {
    getButton('Redaguoti')!.click();
    await fixture.whenStable();
    const dialog = element.querySelector<HTMLDialogElement>('app-task-form dialog')!;
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('input')!.value).toBe('Sukurti formą');

    dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await vi.waitFor(() =>
      expect(element.querySelector('[role="status"]')?.textContent).toBe('Užduotis išsaugota'),
    );
    expect(update).toHaveBeenCalledTimes(1);
  });

  it('saves a new status at once and shows when that fails', async () => {
    const select = element.querySelector<HTMLSelectElement>('app-task-status-select select')!;
    setStatus.mockRejectedValueOnce(Object.assign(new Error(), { code: 'PERMISSION_DENIED' }));

    select.value = 'done';
    select.dispatchEvent(new Event('input'));
    await vi.waitFor(() =>
      expect(element.querySelector('[role="alert"]')?.textContent).toBe(
        'Nepavyko išsaugoti. Trūksta teisių šiam veiksmui atlikti.',
      ),
    );
    expect(setStatus).toHaveBeenCalledExactlyOnceWith('task-01', 'done');
  });

  it('removes the task after a confirmation and returns to the list', async () => {
    let finish = () => {};
    remove.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    getButton('Pašalinti', element.querySelector('app-page-header')!)!.click();
    const dialog = element.querySelector<HTMLDialogElement>(':scope > app-confirm-dialog dialog')!;
    expect(dialog.open).toBe(true);
    expect(dialog.textContent).toContain('Kartu bus pašalinti ir jos komentarai.');
    expect(remove).not.toHaveBeenCalled();

    getButton('Pašalinti', dialog)!.click();
    // The live list drops the task before the database confirms the removal.
    tasks.set([]);
    await fixture.whenStable();
    expect(remove).toHaveBeenCalledExactlyOnceWith('task-01');
    expect(element.textContent).not.toContain('Užduotis nerasta');
    expect(navigate).not.toHaveBeenCalled();

    finish();
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith('/tasks'));
  });

  it('stays on the page and shows the reason when the removal fails', async () => {
    remove.mockRejectedValueOnce(Object.assign(new Error(), { code: 'PERMISSION_DENIED' }));
    getButton('Pašalinti', element.querySelector('app-page-header')!)!.click();
    const dialog = element.querySelector<HTMLDialogElement>(':scope > app-confirm-dialog dialog')!;
    getButton('Pašalinti', dialog)!.click();

    await vi.waitFor(() => expect(dialog.textContent).toContain('Nepavyko pašalinti. Trūksta'));
    expect(dialog.open).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
    expect(element.querySelector('app-task-details')).not.toBeNull();
  });
});
