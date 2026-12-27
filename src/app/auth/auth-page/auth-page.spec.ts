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

  // Fills the fields in the order they appear on the page.
  async function submit(...values: string[]): Promise<void> {
    const inputs = Array.from(element.querySelectorAll('input'));
    expect(inputs.length).toBe(values.length);
    inputs.forEach((input, index) => {
      input.value = values[index];
      input.dispatchEvent(new Event('input'));
    });
    element.querySelector('button')!.click();
    await fixture.whenStable();
  }

  function getErrors(): (string | undefined)[] {
    const alerts = Array.from(element.querySelectorAll('[role="alert"]'));
    return alerts.map((item) => item.textContent?.trim());
  }

  it('logs in without a name and opens the app', async () => {
    await open('login');
    expect(element.querySelector('h1')?.textContent).toBe('Prisijungimas');
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/register');
    expect(element.querySelectorAll('input')[1].type).toBe('password');

    await submit('jonas@example.com', 'slaptas1');

    expect(login).toHaveBeenCalledWith('jonas@example.com', 'slaptas1');
    expect(register).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('registers a new user with a name', async () => {
    await open('register');
    expect(element.querySelector('h1')?.textContent).toBe('Registracija');
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/login');

    await submit('Jonas', 'jonas@example.com', 'slaptas1');

    expect(register).toHaveBeenCalledWith('jonas@example.com', 'slaptas1', 'Jonas');
    expect(login).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('shows the reason when login fails and clears it on the next try', async () => {
    login.mockRejectedValueOnce(
      Object.assign(new Error('Failed'), { code: 'auth/invalid-credential' }),
    );
    await open('login');
    await submit('jonas@example.com', 'neteisingas');

    expect(getErrors()).toEqual(['Neteisingas el. paštas arba slaptažodis.']);
    expect(navigate).not.toHaveBeenCalled();

    await submit('jonas@example.com', 'slaptas1');
    expect(getErrors()).toEqual([]);
  });

  it.each([
    ['', '', ['Įveskite el. pašto adresą', 'Įveskite slaptažodį']],
    [
      'abc',
      '12345',
      ['Neteisingas el. pašto adresas', 'Slaptažodį turi sudaryti bent 6 simboliai'],
    ],
  ])('does not log in with email "%s" and password "%s"', async (email, password, messages) => {
    await open('login');
    await submit(email, password);

    expect(login).not.toHaveBeenCalled();
    expect(getErrors()).toEqual(messages);
  });

  it.each([
    ['', 'Įveskite vardą'],
    ['A', 'Vardas turi būti 2–40 simbolių'],
    ['A'.repeat(41), 'Vardas turi būti 2–40 simbolių'],
    ['   ', 'Vardas turi būti 2–40 simbolių'],
  ])('does not register with the name "%s"', async (name, message) => {
    await open('register');
    await submit(name, 'jonas@example.com', 'slaptas1');

    expect(register).not.toHaveBeenCalled();
    expect(getErrors()).toEqual([message]);
  });
});
