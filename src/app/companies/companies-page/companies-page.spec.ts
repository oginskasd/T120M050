import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyStore } from '../company-store';
import { CompaniesPage } from './companies-page';

// jsdom does not support showModal() and close() yet.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};

describe('CompaniesPage', () => {
  let fixture: ComponentFixture<CompaniesPage>;
  let element: HTMLElement;

  beforeEach(async () => {
    const companyStore = {
      companies: signal([]),
      loading: signal(false),
      errorMessage: signal(null),
      add: vi.fn().mockResolvedValue(undefined),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: CompanyStore, useValue: companyStore }],
    });
    fixture = TestBed.createComponent(CompaniesPage);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  function openForm(): void {
    element.querySelector('button')!.click();
  }

  async function saveCompany(): Promise<void> {
    const dialog = element.querySelector('dialog')!;
    const nameInput = dialog.querySelector<HTMLInputElement>('input[type="text"]')!;
    const emailInput = dialog.querySelector<HTMLInputElement>('input[type="email"]')!;
    nameInput.value = 'Baltic Soft';
    nameInput.dispatchEvent(new Event('input'));
    emailInput.value = 'info@example.com';
    emailInput.dispatchEvent(new Event('input'));
    dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();
  }

  it('opens the company form from the button', () => {
    expect(element.querySelector('dialog')?.open).toBe(false);

    openForm();

    expect(element.querySelector('dialog')?.open).toBe(true);
  });

  it('shows the success message after saving, until the form is opened again', async () => {
    openForm();
    await saveCompany();
    expect(element.textContent).toContain('Įmonė sėkmingai išsaugota');

    openForm();
    await fixture.whenStable();
    expect(element.textContent).not.toContain('Įmonė sėkmingai išsaugota');
  });
});
