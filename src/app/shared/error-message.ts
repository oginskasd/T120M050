import { TimeoutError } from './with-timeout';

export function errorMessage(error: unknown): string {
  if (error instanceof TimeoutError) {
    return 'Nepavyko prisijungti prie duomenų bazės. Patikrinkite interneto ryšį.';
  }

  // Firebase puts the reason in the code when writing, but sometimes only in the message when reading.
  const { code, message } = error as { code?: string; message?: string };
  if (/permission[ _]denied/i.test(`${code} ${message}`)) {
    return 'Trūksta teisių šiam veiksmui atlikti.';
  }

  return 'Įvyko nenumatyta klaida. Bandykite dar kartą.';
}
