import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { AuthStore } from './auth/auth-store';
import { UserStore } from './users/user-store';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;
  const user = signal<{ uid: string } | null>(null);
  const loading = signal(false);
  const logout = vi.fn<AuthStore['logout']>();

  beforeEach(async () => {
    user.set({ uid: 'user-1' });
    loading.set(false);
    logout.mockReset().mockResolvedValue();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'login', children: [] }]),
        { provide: AuthStore, useValue: { user, logout } },
        { provide: UserStore, useValue: { loading, nameOf: (id: string) => `Vardas ${id}` } },
      ],
    });
    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('shows the name of the signed-in user once the users are loaded', async () => {
    expect(element.querySelector('header')?.textContent).toContain('Vardas user-1');

    loading.set(true);
    await fixture.whenStable();
    expect(element.querySelector('header')?.textContent).not.toContain('Vardas');
    expect(element.querySelector('header button')).not.toBeNull();
  });

  it('opens the login page once the user is gone, also after a logout in another tab', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    element.querySelector<HTMLButtonElement>('header button')!.click();
    await fixture.whenStable();
    expect(logout).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();

    user.set(null);
    await fixture.whenStable();
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/login');
  });

  it('leaves a guest on the page they opened', async () => {
    fixture.destroy();
    user.set(null);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    await TestBed.createComponent(App).whenStable();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('hides the menu and the logout button from guests', async () => {
    user.set(null);
    await fixture.whenStable();

    expect(element.querySelector('header')).not.toBeNull();
    expect(element.querySelector('header nav')).toBeNull();
    expect(element.querySelector('header button')).toBeNull();
  });
});
