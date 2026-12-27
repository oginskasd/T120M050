import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { CompanyStore } from './companies/company-store';

describe('App', () => {
  it('shows the company form and the list from the store', async () => {
    const reload = vi.fn();
    const companyStore = {
      companies: signal([]),
      loading: signal(false),
      errorMessage: signal('Klaida.'),
      reload,
    };
    TestBed.configureTestingModule({
      providers: [{ provide: CompanyStore, useValue: companyStore }],
    });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent).toBe('Mini CRM');
    expect(element.querySelector('app-company-form')).not.toBeNull();

    element.querySelector<HTMLButtonElement>('app-company-list button')!.click();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
