import { errorMessage } from './error-message';
import { withTimeout } from './with-timeout';

describe('errorMessage', () => {
  it('explains a database call that gets no answer within 10 seconds', async () => {
    vi.useFakeTimers();
    const result = withTimeout(new Promise(() => {})).then(null, errorMessage);
    await vi.advanceTimersByTimeAsync(10_000);
    vi.useRealTimers();

    expect(await Promise.race([result, 'still waiting'])).toBe(
      'Nepavyko prisijungti prie duomenų bazės. Patikrinkite interneto ryšį.',
    );
  });

  it.each([
    ['code', Object.assign(new Error('Failed'), { code: 'PERMISSION_DENIED' })],
    ['message', new Error('Permission denied')],
  ])('explains missing permissions given in the error %s', (_, error) => {
    expect(errorMessage(error)).toBe('Trūksta teisių šiam veiksmui atlikti.');
  });

  it('falls back to a general message', () => {
    expect(errorMessage(new Error('Boom'))).toBe('Įvyko nenumatyta klaida. Bandykite dar kartą.');
  });
});
