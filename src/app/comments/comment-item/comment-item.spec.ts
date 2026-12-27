import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommentItem } from './comment-item';

describe('CommentItem', () => {
  let fixture: ComponentFixture<CommentItem>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(CommentItem);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('comment', {
      id: 'comment-01',
      text: 'Jau baigiu.',
      authorId: 'user-1',
      createdAt: Date.UTC(2026, 11, 4, 12),
    });
    fixture.componentRef.setInput('authorName', 'Ona Petrauskienė');
  });

  it('shows the author, the date and the text', async () => {
    fixture.componentRef.setInput('canDelete', false);
    await fixture.whenStable();

    expect(element.textContent).toContain('Ona Petrauskienė');
    expect(element.textContent).toContain('2026-12-04');
    expect(element.textContent).toContain('Jau baigiu.');
    expect(element.textContent).not.toContain('user-1');
    expect(element.querySelector('button')).toBeNull();
  });

  it('offers to delete only when allowed', async () => {
    const deleteRequested = vi.fn();
    fixture.componentInstance.deleteRequested.subscribe(deleteRequested);
    fixture.componentRef.setInput('canDelete', true);
    await fixture.whenStable();

    element.querySelector('button')!.click();
    expect(deleteRequested).toHaveBeenCalledTimes(1);
  });
});
