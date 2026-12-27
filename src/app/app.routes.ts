import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './auth/auth-guard';
import { AuthPage } from './auth/auth-page/auth-page';
import { CompaniesPage } from './companies/companies-page/companies-page';

export const routes: Routes = [
  { path: 'login', component: AuthPage, data: { mode: 'login' }, canActivate: [guestGuard] },
  { path: 'register', component: AuthPage, data: { mode: 'register' }, canActivate: [guestGuard] },
  { path: '', pathMatch: 'full', component: CompaniesPage, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
