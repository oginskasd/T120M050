import { Component, computed, inject, input, signal } from '@angular/core';
import { email, form, FormRoot, minLength, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../shared/error-message';
import { TextField } from '../../shared/text-field/text-field';
import { AuthStore } from '../auth-store';

const TEXTS = {
  login: {
    title: 'Prisijungimas',
    button: 'Prisijungti',
    link: 'Neturite paskyros? Registruokitės',
    linkPath: '/register',
  },
  register: {
    title: 'Registracija',
    button: 'Registruotis',
    link: 'Jau turite paskyrą? Prisijunkite',
    linkPath: '/login',
  },
};

@Component({
  selector: 'app-auth-page',
  imports: [FormRoot, RouterLink, TextField],
  templateUrl: './auth-page.html',
})
export class AuthPage {
  readonly mode = input.required<'login' | 'register'>();

  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);

  protected readonly texts = computed(() => TEXTS[this.mode()]);
  protected readonly authError = signal<string | null>(null);

  protected readonly authForm = form(
    signal({ email: '', password: '' }),
    (path) => {
      required(path.email, { message: 'Įveskite el. pašto adresą' });
      email(path.email, { message: 'Neteisingas el. pašto adresas' });

      required(path.password, { message: 'Įveskite slaptažodį' });
      minLength(path.password, 6, { message: 'Slaptažodį turi sudaryti bent 6 simboliai' });
    },
    {
      submission: {
        action: async (field) => {
          this.authError.set(null);
          const { email, password } = field().value();
          try {
            await this.authStore[this.mode()](email, password);
            await this.router.navigateByUrl('/');
          } catch (error) {
            this.authError.set(errorMessage(error));
          }
        },
        onInvalid: () => this.authError.set(null),
      },
    },
  );
}
