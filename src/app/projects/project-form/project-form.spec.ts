import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Project } from '../project';
import { ProjectStore } from '../project-store';
import { ProjectForm } from './project-form';

const PROJECT: Project = {
  id: 'project-01',
  name: 'Svetainė',
  description: 'Pirma\nAntra',
  ownerId: 'user-1',
  createdAt: 1,
};

describe('ProjectForm', () => {
  let fixture: ComponentFixture<ProjectForm>;
  let form: ProjectForm;
  let dialog: HTMLDialogElement;
  const add = vi.fn<ProjectStore['add']>();
  const update = vi.fn<ProjectStore['update']>();
  const saved = vi.fn();

  beforeEach(async () => {
    add.mockReset().mockResolvedValue();
    update.mockReset().mockResolvedValue();
    saved.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: ProjectStore, useValue: { add, update } }],
    });
    fixture = TestBed.createComponent(ProjectForm);
    form = fixture.componentInstance;
    form.saved.subscribe(saved);
    await fixture.whenStable();
    dialog = fixture.nativeElement.querySelector('dialog');
  });

  function fill(selector: 'input' | 'textarea', value: string): void {
    const field = dialog.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector)!;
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

  it('creates a project', async () => {
    form.openNew();
    await fixture.whenStable();
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('h2')?.textContent).toBe('Naujas projektas');

    fill('input', 'Konferencija');
    await submit();

    expect(add).toHaveBeenCalledExactlyOnceWith({ name: 'Konferencija', description: '' });
    expect(saved).toHaveBeenCalledTimes(1);
    expect(dialog.open).toBe(false);
  });

  it('saves only the edited fields of an existing project', async () => {
    form.openEdit(PROJECT);
    await fixture.whenStable();
    expect(dialog.querySelector('h2')?.textContent).toBe('Projekto redagavimas');

    fill('input', 'Nauja svetainė');
    await submit();

    expect(update).toHaveBeenCalledExactlyOnceWith('project-01', {
      name: 'Nauja svetainė',
      description: 'Pirma\nAntra',
    });
    expect(add).not.toHaveBeenCalled();
    expect(saved).toHaveBeenCalledTimes(1);
  });

  it.each<['input' | 'textarea', string, string]>([
    ['input', '', 'Įveskite pavadinimą'],
    ['input', 'ab', 'Pavadinimas turi būti 3–60 simbolių'],
    ['input', 'a'.repeat(61), 'Pavadinimas turi būti 3–60 simbolių'],
    ['textarea', 'a\n'.repeat(151), 'Aprašymas negali būti ilgesnis nei 300 simbolių'],
  ])('does not save when the %s is "%s"', async (selector, value, message) => {
    form.openEdit(PROJECT);
    fill(selector, value);
    await submit();

    expect(getErrors()).toEqual([message]);
    expect(update).not.toHaveBeenCalled();
    expect(dialog.open).toBe(true);
  });

  it('keeps the values and shows the reason when saving fails', async () => {
    add.mockRejectedValueOnce(Object.assign(new Error(), { code: 'PERMISSION_DENIED' }));
    form.openNew();
    fill('input', 'Konferencija');
    await submit();

    await vi.waitFor(() =>
      expect(getErrors()).toEqual(['Nepavyko išsaugoti. Trūksta teisių šiam veiksmui atlikti.']),
    );
    expect(dialog.querySelector('input')!.value).toBe('Konferencija');
    expect(dialog.open).toBe(true);
    expect(saved).not.toHaveBeenCalled();
  });
});
