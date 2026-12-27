import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDialog } from './confirm-dialog';

describe('ConfirmDialog', () => {
  let fixture: ComponentFixture<ConfirmDialog>;
  let element: HTMLElement;
  const confirmed = vi.fn();

  beforeEach(async () => {
    confirmed.mockReset();
    fixture = TestBed.createComponent(ConfirmDialog);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('message', 'Ar tikrai?');
    fixture.componentInstance.confirmed.subscribe(confirmed);
    await fixture.whenStable();
  });

  function getButton(text: string): HTMLButtonElement {
    const buttons = Array.from(element.querySelectorAll('button'));
    return buttons.find((button) => button.textContent?.trim() === text)!;
  }

  it('asks the question and reports the confirmation', () => {
    const dialog = element.querySelector('dialog')!;
    expect(dialog.open).toBe(false);

    fixture.componentInstance.open();
    expect(dialog.open).toBe(true);
    expect(dialog.textContent).toContain('Ar tikrai?');

    getButton('Pašalinti').click();
    expect(confirmed).toHaveBeenCalledTimes(1);
  });

  it('closes without a confirmation when cancelled', () => {
    fixture.componentInstance.open();
    getButton('Atšaukti').click();

    expect(element.querySelector('dialog')!.open).toBe(false);
    expect(confirmed).not.toHaveBeenCalled();
  });

  it('cannot be closed or confirmed again while busy', async () => {
    fixture.componentRef.setInput('busy', true);
    await fixture.whenStable();

    expect(element.querySelector('dialog')!.getAttribute('closedby')).toBe('none');
    expect(getButton('Pašalinti').disabled).toBe(true);
    expect(getButton('Atšaukti').disabled).toBe(true);
  });

  it('shows why the removal failed', async () => {
    fixture.componentRef.setInput('errorMessage', 'Trūksta teisių.');
    await fixture.whenStable();

    expect(element.querySelector('[role="alert"]')?.textContent).toBe(
      'Nepavyko pašalinti. Trūksta teisių.',
    );
  });
});
