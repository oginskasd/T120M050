import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { AuthStore } from './auth/auth-store';
import { CompaniesPage } from './companies/companies-page/companies-page';
import { CompanyStore } from './companies/company-store';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;
  const user = signal<{ email: string } | null>(null);
  const logout = vi.fn<AuthStore['logout']>();
  const reload = vi.fn();

  beforeEach(async () => {
    user.set({ email: 'jonas@example.com' });
    logout.mockReset().mockResolvedValue();
    reload.mockReset();
    const companyStore = {
      companies: signal([]),
      loading: signal(false),
      errorMessage: signal('Klaida.'),
      reload,
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '', component: CompaniesPage }]),
        { provide: AuthStore, useValue: { user, logout } },
        { provide: CompanyStore, useValue: companyStore },
      ],
    });
    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
  });

  it('shows the company form and the list from the store', () => {
    expect(element.querySelector('h1')?.textContent).toBe('Mini CRM');
    expect(element.querySelector('app-company-form')).not.toBeNull();

    element.querySelector<HTMLButtonElement>('app-company-list button')!.click();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('shows the signed-in user and logs out', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    expect(element.querySelector('header')?.textContent).toContain('jonas@example.com');

    element.querySelector<HTMLButtonElement>('header button')!.click();
    await fixture.whenStable();

    expect(logout).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('/login');
  });

  it('hides the logout button from guests', async () => {
    user.set(null);
    await fixture.whenStable();

    expect(element.querySelector('header button')).toBeNull();
  });
});
