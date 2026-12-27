import { errorMessage } from './error-message';
import { TimeoutError, withTimeout } from './with-timeout';

describe('errorMessage', () => {
  it('warns not to repeat a write that gets no answer within 10 seconds', async () => {
    vi.useFakeTimers();
    const result = withTimeout(new Promise(() => {})).then(null, errorMessage);
    await vi.advanceTimersByTimeAsync(10_000);
    vi.useRealTimers();

    expect(await Promise.race([result, 'still waiting'])).toBe(
      'Nėra ryšio su duomenų baze. Pakeitimas bus išsiųstas, kai ryšys atsiras, todėl nekartokite veiksmo ir neuždarykite puslapio.',
    );
  });

  it('explains a read that gets no answer', () => {
    expect(errorMessage(new TimeoutError())).toBe(
      'Nepavyko prisijungti prie duomenų bazės. Patikrinkite interneto ryšį.',
    );
  });

  it.each([
    ['code', Object.assign(new Error('Failed'), { code: 'PERMISSION_DENIED' })],
    ['message', new Error('Permission denied')],
  ])('explains missing permissions given in the error %s', (_, error) => {
    expect(errorMessage(error)).toBe('Trūksta teisių šiam veiksmui atlikti.');
  });

  it.each([
    ['auth/invalid-credential', 'Neteisingas el. paštas arba slaptažodis.'],
    ['auth/wrong-password', 'Neteisingas el. paštas arba slaptažodis.'],
    ['auth/user-not-found', 'Neteisingas el. paštas arba slaptažodis.'],
    ['auth/email-already-in-use', 'Šis el. paštas jau užregistruotas.'],
    ['auth/weak-password', 'Slaptažodis per silpnas – bent 6 simboliai.'],
    ['auth/invalid-email', 'Neteisingas el. pašto adresas.'],
    ['auth/too-many-requests', 'Per daug bandymų. Pabandykite vėliau.'],
    [
      'auth/network-request-failed',
      'Nepavyko prisijungti prie serverio. Patikrinkite interneto ryšį.',
    ],
  ])('explains %s', (code, message) => {
    expect(errorMessage(Object.assign(new Error('Failed'), { code }))).toBe(message);
  });

  it('falls back to a general message', () => {
    expect(errorMessage(new Error('Boom'))).toBe('Įvyko nenumatyta klaida. Bandykite dar kartą.');
  });
});
