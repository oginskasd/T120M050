import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommentStore } from '../comment-store';
import { CommentForm } from './comment-form';

describe('CommentForm', () => {
  let fixture: ComponentFixture<CommentForm>;
  let element: HTMLElement;
  const add = vi.fn<CommentStore['add']>();

  beforeEach(async () => {
    add.mockReset().mockResolvedValue();
    TestBed.configureTestingModule({ providers: [{ provide: CommentStore, useValue: { add } }] });
    fixture = TestBed.createComponent(CommentForm);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('taskId', 'task-01');
    await fixture.whenStable();
  });

  async function submit(text: string): Promise<void> {
    const field = element.querySelector('textarea')!;
    field.value = text;
    field.dispatchEvent(new Event('input'));
    element.querySelector('button')!.click();
    await fixture.whenStable();
  }

  function getErrors(): (string | undefined)[] {
    const alerts = Array.from(element.querySelectorAll('[role="alert"]'));
    return alerts.map((item) => item.textContent?.trim());
  }

  it('adds the comment to the task and empties the field', async () => {
    await submit('Pirma\nAntra');

    expect(add).toHaveBeenCalledExactlyOnceWith('task-01', 'Pirma\nAntra');
    await vi.waitFor(() => expect(element.querySelector('textarea')!.value).toBe(''));
    expect(getErrors()).toEqual([]);
  });

  it.each([
    ['', 'Įveskite komentarą'],
    [' \n ', 'Įveskite komentarą'],
    ['a'.repeat(501), 'Komentaras negali būti ilgesnis nei 500 simbolių'],
  ])('does not add the comment "%s"', async (text, message) => {
    await submit(text);

    expect(add).not.toHaveBeenCalled();
    expect(getErrors()).toEqual([message]);
  });

  it('keeps the text and shows the reason when saving fails', async () => {
    add.mockRejectedValueOnce(Object.assign(new Error(), { code: 'PERMISSION_DENIED' }));
    await submit('Labas');

    await vi.waitFor(() =>
      expect(getErrors()).toEqual(['Nepavyko išsaugoti. Trūksta teisių šiam veiksmui atlikti.']),
    );
    expect(element.querySelector('textarea')!.value).toBe('Labas');
  });
});
