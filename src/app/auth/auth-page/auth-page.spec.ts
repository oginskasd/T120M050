import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthStore } from '../auth-store';
import { AuthPage } from './auth-page';

describe('AuthPage', () => {
  let fixture: ComponentFixture<AuthPage>;
  let element: HTMLElement;
  let navigate: ReturnType<typeof vi.spyOn>;
  const login = vi.fn<AuthStore['login']>();
  const register = vi.fn<AuthStore['register']>();

  beforeEach(() => {
    login.mockReset().mockResolvedValue();
    register.mockReset().mockResolvedValue();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthStore, useValue: { login, register } }],
    });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(AuthPage);
    element = fixture.nativeElement;
  });

  async function open(mode: 'login' | 'register'): Promise<void> {
    fixture.componentRef.setInput('mode', mode);
    await fixture.whenStable();
  }

  async function submit(email: string, password: string): Promise<void> {
    const [emailInput, passwordInput] = Array.from(element.querySelectorAll('input'));
    emailInput.value = email;
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = password;
    passwordInput.dispatchEvent(new Event('input'));
    element.querySelector('button')!.click();
    await fixture.whenStable();
  }

  function getErrors(): (string | undefined)[] {
    const alerts = Array.from(element.querySelectorAll('[role="alert"]'));
    return alerts.map((item) => item.textContent?.trim());
  }

  it('logs in and opens the companies page', async () => {
    await open('login');
    expect(element.querySelector('h2')?.textContent).toBe('Prisijungimas');
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/register');

    await submit('jonas@example.com', 'slaptas1');

    expect(login).toHaveBeenCalledWith('jonas@example.com', 'slaptas1');
    expect(register).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('registers a new user in register mode', async () => {
    await open('register');
    expect(element.querySelector('h2')?.textContent).toBe('Registracija');
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/login');

    await submit('jonas@example.com', 'slaptas1');

    expect(register).toHaveBeenCalledWith('jonas@example.com', 'slaptas1');
    expect(login).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('shows the reason and stays on the page when login fails', async () => {
    login.mockRejectedValue(
      Object.assign(new Error('Failed'), { code: 'auth/invalid-credential' }),
    );
    await open('login');
    await submit('jonas@example.com', 'neteisingas');

    expect(getErrors()).toEqual(['Neteisingas el. paštas arba slaptažodis.']);
    expect(navigate).not.toHaveBeenCalled();
  });

  it.each([
    ['', '', ['Įveskite el. pašto adresą', 'Įveskite slaptažodį']],
    [
      'abc',
      '12345',
      ['Neteisingas el. pašto adresas', 'Slaptažodį turi sudaryti bent 6 simboliai'],
    ],
  ])('does not submit email "%s" with password "%s"', async (email, password, messages) => {
    await open('login');
    await submit(email, password);

    expect(login).not.toHaveBeenCalled();
    expect(getErrors()).toEqual(messages);
  });
});
