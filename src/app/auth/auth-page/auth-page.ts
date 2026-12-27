import { Component, computed, inject, input, signal } from '@angular/core';
import { email, form, FormRoot, minLength, pattern, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { Button } from '../../shared/button';
import { errorMessage } from '../../shared/error-message';
import { Message } from '../../shared/message/message';
import { TextField } from '../../shared/text-field/text-field';
import { AuthStore } from '../auth-store';

// (?=.*\S): at least one character is not a space.
const NAME = /^(?=.*\S).{2,40}$/;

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
  imports: [Button, FormRoot, Message, RouterLink, TextField],
  templateUrl: './auth-page.html',
})
export class AuthPage {
  readonly mode = input.required<'login' | 'register'>();

  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);

  protected readonly texts = computed(() => TEXTS[this.mode()]);
  protected readonly authError = signal<string | null>(null);

  protected readonly authForm = form(
    signal({ name: '', email: '', password: '' }),
    (path) => {
      required(path.name, {
        message: 'Įveskite vardą',
        when: () => this.mode() === 'register',
      });
      pattern(path.name, NAME, { message: 'Vardas turi būti 2–40 simbolių' });

      required(path.email, { message: 'Įveskite el. pašto adresą' });
      email(path.email, { message: 'Neteisingas el. pašto adresas' });

      required(path.password, { message: 'Įveskite slaptažodį' });
      minLength(path.password, 6, { message: 'Slaptažodį turi sudaryti bent 6 simboliai' });
    },
    {
      submission: {
        action: async (field) => {
          this.authError.set(null);
          const { name, email, password } = field().value();
          try {
            if (this.mode() === 'register') {
              await this.authStore.register(email, password, name);
            } else {
              await this.authStore.login(email, password);
            }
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
