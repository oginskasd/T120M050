import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { AuthStore } from '../../auth/auth-store';
import { UserStore } from '../../users/user-store';
import { CommentStore } from '../comment-store';
import { TaskComment } from '../task-comment';
import { CommentList } from './comment-list';

const OWN: TaskComment = { id: 'c1', text: 'Mano', authorId: 'user-1', createdAt: 2 };
const OTHER: TaskComment = { id: 'c2', text: 'Kito', authorId: 'user-2', createdAt: 1 };

describe('CommentList', () => {
  let fixture: ComponentFixture<CommentList>;
  let element: HTMLElement;
  let comments: Subject<TaskComment[]>;
  const list = vi.fn<CommentStore['list']>();
  const remove = vi.fn<CommentStore['remove']>();

  beforeEach(async () => {
    comments = new Subject();
    list.mockReset().mockImplementation(() => comments);
    remove.mockReset().mockResolvedValue();
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthStore, useValue: { user: signal({ uid: 'user-1' }) } },
        { provide: UserStore, useValue: { nameOf: (id: string) => `Vardas ${id}` } },
        { provide: CommentStore, useValue: { list, remove } },
      ],
    });
    fixture = TestBed.createComponent(CommentList);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('taskId', 'task-01');
    // Not whenStable: it waits for the first comments.
    fixture.detectChanges();
  });

  async function show(...items: TaskComment[]): Promise<void> {
    comments.next(items);
    await fixture.whenStable();
  }

  it('shows the live comments of the task, oldest first', async () => {
    expect(list).toHaveBeenCalledExactlyOnceWith('task-01');
    expect(element.textContent).toContain('Kraunama…');

    await show(OWN);
    expect(element.querySelectorAll('app-comment-item').length).toBe(1);

    await show(OWN, OTHER);
    const items = Array.from(element.querySelectorAll('app-comment-item'));
    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining('Kito'),
      expect.stringContaining('Mano'),
    ]);
    expect(items[0].textContent).toContain('Vardas user-2');
  });

  it('shows the empty and failed states', async () => {
    await show();
    expect(element.textContent).toContain('Komentarų dar nėra');

    comments.error(Object.assign(new Error(), { code: 'PERMISSION_DENIED' }));
    await fixture.whenStable();
    expect(element.textContent).toContain('Nepavyko užkrauti duomenų. Trūksta teisių');

    comments = new Subject();
    element.querySelector<HTMLButtonElement>('app-load-state button')!.click();
    fixture.detectChanges();
    await show(OTHER);
    expect(element.textContent).toContain('Kito');
  });

  it('removes only an own comment and only after a confirmation', async () => {
    await show(OWN, OTHER);
    const buttons = element.querySelectorAll<HTMLButtonElement>('app-comment-item button');
    expect(buttons.length).toBe(1);

    buttons[0].click();
    const dialog = element.querySelector('dialog')!;
    expect(dialog.open).toBe(true);
    expect(dialog.textContent).toContain('Ar tikrai norite pašalinti šį komentarą?');
    expect(remove).not.toHaveBeenCalled();

    dialog.querySelectorAll('button')[1].click();
    await vi.waitFor(() => expect(dialog.open).toBe(false));
    expect(remove).toHaveBeenCalledExactlyOnceWith('task-01', 'c1');
  });

  it('shows the reason when the removal fails', async () => {
    remove.mockRejectedValueOnce(Object.assign(new Error(), { code: 'PERMISSION_DENIED' }));
    await show(OWN);
    element.querySelector<HTMLButtonElement>('app-comment-item button')!.click();
    const dialog = element.querySelector('dialog')!;
    dialog.querySelectorAll('button')[1].click();

    await vi.waitFor(() => expect(dialog.textContent).toContain('Nepavyko pašalinti. Trūksta'));
    expect(dialog.open).toBe(true);
  });
});
