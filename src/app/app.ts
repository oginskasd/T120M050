import { Component, computed, effect, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthStore } from './auth/auth-store';
import { Header } from './layout/header/header';
import { UserStore } from './users/user-store';

@Component({
  selector: 'app-root',
  imports: [Header, RouterOutlet],
  templateUrl: './app.html',
  host: { class: 'block min-h-screen bg-slate-100 text-slate-800' },
})
export class App {
  protected readonly authStore = inject(AuthStore);
  private readonly userStore = inject(UserStore);
  private readonly router = inject(Router);

  protected readonly userName = computed(() => {
    const user = this.authStore.user();
    if (!user) {
      return null;
    }
    return this.userStore.loading() ? '' : this.userStore.nameOf(user.uid);
  });

  constructor() {
    // Not in a click handler: the user is also gone after logging out in another tab.
    let signedIn = false;
    effect(() => {
      const user = this.authStore.user();
      if (signedIn && !user) {
        this.router.navigateByUrl('/login');
      }
      signedIn = !!user;
    });
  }
}
