import { TimeoutError, WriteTimeoutError } from './with-timeout';

const WRONG_CREDENTIALS = 'Neteisingas el. paštas arba slaptažodis.';

const AUTH_MESSAGES: Record<string, string> = {
  'auth/invalid-credential': WRONG_CREDENTIALS,
  'auth/wrong-password': WRONG_CREDENTIALS,
  'auth/user-not-found': WRONG_CREDENTIALS,
  'auth/email-already-in-use': 'Šis el. paštas jau užregistruotas.',
  'auth/weak-password': 'Slaptažodis per silpnas – bent 6 simboliai.',
  'auth/invalid-email': 'Neteisingas el. pašto adresas.',
  'auth/too-many-requests': 'Per daug bandymų. Pabandykite vėliau.',
  'auth/network-request-failed': 'Nepavyko prisijungti prie serverio. Patikrinkite interneto ryšį.',
};

export function errorMessage(error: unknown): string {
  if (error instanceof WriteTimeoutError) {
    return 'Nėra ryšio su duomenų baze. Pakeitimas bus išsiųstas, kai ryšys atsiras, todėl nekartokite veiksmo ir neuždarykite puslapio.';
  }
  if (error instanceof TimeoutError) {
    return 'Nepavyko prisijungti prie duomenų bazės. Patikrinkite interneto ryšį.';
  }

  // Firebase puts the reason in the code when writing, but sometimes only in the message when reading.
  const { code, message } = error as { code?: string; message?: string };
  if (/permission[ _]denied/i.test(`${code} ${message}`)) {
    return 'Trūksta teisių šiam veiksmui atlikti.';
  }

  return AUTH_MESSAGES[code ?? ''] ?? 'Įvyko nenumatyta klaida. Bandykite dar kartą.';
}
