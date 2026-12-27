import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectStore } from '../../projects/project-store';
import { UserStore } from '../../users/user-store';
import { Task } from '../task';
import { TaskStore } from '../task-store';
import { TaskForm } from './task-form';

const TASK: Task = {
  id: 'task-01',
  title: 'Sukurti formą',
  description: 'Pirma eilutė\nAntra eilutė',
  projectId: 'project-02',
  status: 'in_progress',
  dueDate: '2027-01-15',
  assigneeId: 'user-1',
  ownerId: 'user-2',
  createdAt: 1,
};

describe('TaskForm', () => {
  let fixture: ComponentFixture<TaskForm>;
  let form: TaskForm;
  let dialog: HTMLDialogElement;
  const add = vi.fn<TaskStore['add']>();
  const update = vi.fn<TaskStore['update']>();
  const saved = vi.fn();

  beforeEach(async () => {
    add.mockReset().mockResolvedValue();
    update.mockReset().mockResolvedValue();
    saved.mockReset();
    const projects = signal([
      { id: 'project-01', name: 'Svetainė' },
      { id: 'project-02', name: 'Konferencija' },
    ]);
    const users = signal([{ id: 'user-1', name: 'Ona Petrauskienė' }]);
    TestBed.configureTestingModule({
      providers: [
        { provide: TaskStore, useValue: { add, update } },
        { provide: ProjectStore, useValue: { projects } },
        { provide: UserStore, useValue: { users } },
      ],
    });
    fixture = TestBed.createComponent(TaskForm);
    form = fixture.componentInstance;
    form.saved.subscribe(saved);
    await fixture.whenStable();
    dialog = fixture.nativeElement.querySelector('dialog');
  });

  function getField(label: string): HTMLInputElement | HTMLSelectElement {
    const labels = Array.from(dialog.querySelectorAll('label'));
    const found = labels.find((item) => item.querySelector('span')?.textContent === label);
    return found!.querySelector<HTMLInputElement | HTMLSelectElement>('input, select, textarea')!;
  }

  function fill(label: string, value: string): void {
    const field = getField(label);
    field.value = value;
    field.dispatchEvent(new Event('input'));
  }

  async function submit(): Promise<void> {
    dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();
  }

  function getErrors(): (string | undefined)[] {
    const alerts = Array.from(dialog.querySelectorAll('[role="alert"]'));
    return alerts.map((item) => item.textContent?.trim());
  }

  it('creates a task in the preselected project', async () => {
    form.openNew('project-02');
    await fixture.whenStable();
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('h2')?.textContent).toBe('Nauja užduotis');
    expect(getField('Projektas').value).toBe('project-02');
    expect(getField('Būsena').value).toBe('todo');

    fill('Pavadinimas', 'Nauja');
    fill('Atsakingas', 'user-1');
    fill('Terminas', '2027-02-01');
    await submit();

    expect(add).toHaveBeenCalledExactlyOnceWith({
      title: 'Nauja',
      description: '',
      projectId: 'project-02',
      status: 'todo',
      dueDate: '2027-02-01',
      assigneeId: 'user-1',
    });
    expect(update).not.toHaveBeenCalled();
    expect(saved).toHaveBeenCalledTimes(1);
    expect(dialog.open).toBe(false);
  });

  it('saves only the edited fields of an existing task', async () => {
    form.openEdit(TASK);
    await fixture.whenStable();
    expect(dialog.querySelector('h2')?.textContent).toBe('Užduoties redagavimas');
    expect(getField('Aprašymas').value).toBe('Pirma eilutė\nAntra eilutė');
    expect(getField('Terminas').value).toBe('2027-01-15');

    fill('Atsakingas', '');
    await submit();

    expect(update).toHaveBeenCalledExactlyOnceWith('task-01', {
      title: 'Sukurti formą',
      description: 'Pirma eilutė\nAntra eilutė',
      projectId: 'project-02',
      status: 'in_progress',
      dueDate: '2027-01-15',
      assigneeId: '',
    });
    expect(add).not.toHaveBeenCalled();
    expect(saved).toHaveBeenCalledTimes(1);
  });

  it('starts empty after an edited task', async () => {
    form.openEdit(TASK);
    form.openNew();
    await fixture.whenStable();

    expect(getField('Pavadinimas').value).toBe('');
    expect(getField('Projektas').value).toBe('');
    await submit();
    expect(getErrors()).toEqual(['Įveskite pavadinimą', 'Pasirinkite projektą']);
    expect(add).not.toHaveBeenCalled();

    form.openNew();
    await fixture.whenStable();
    expect(getErrors()).toEqual([]);
  });

  it.each([
    ['Pavadinimas', 'ab', 'Pavadinimas turi būti 3–80 simbolių'],
    ['Pavadinimas', 'a'.repeat(81), 'Pavadinimas turi būti 3–80 simbolių'],
    ['Pavadinimas', '    ', 'Pavadinimas turi būti 3–80 simbolių'],
    ['Aprašymas', 'a\n'.repeat(251), 'Aprašymas negali būti ilgesnis nei 500 simbolių'],
  ])('does not save when the field %s is "%s"', async (label, value, message) => {
    form.openEdit(TASK);
    fill(label, value);
    await submit();

    expect(getErrors()).toEqual([message]);
    expect(update).not.toHaveBeenCalled();
    expect(dialog.open).toBe(true);
  });

  it('explains why a half-typed date cannot be saved', async () => {
    form.openEdit(TASK);
    await fixture.whenStable();
    // The browser only marks such a date as bad input, without an input event.
    Object.defineProperty(getField('Terminas'), 'validity', { value: { badInput: true } });
    getField('Terminas').dispatchEvent(new Event('keyup'));
    await submit();

    expect(getErrors()).toEqual(['Neteisinga data']);
    expect(update).not.toHaveBeenCalled();
  });

  it('keeps the values and shows the reason when saving fails', async () => {
    update.mockRejectedValueOnce(Object.assign(new Error(), { code: 'PERMISSION_DENIED' }));
    form.openEdit(TASK);
    fill('Pavadinimas', 'Pakeistas');
    await submit();

    await vi.waitFor(() =>
      expect(getErrors()).toEqual(['Nepavyko išsaugoti. Trūksta teisių šiam veiksmui atlikti.']),
    );
    expect(getField('Pavadinimas').value).toBe('Pakeistas');
    expect(dialog.open).toBe(true);
    expect(saved).not.toHaveBeenCalled();

    form.openEdit(TASK);
    await fixture.whenStable();
    expect(getErrors()).toEqual([]);
  });
});
