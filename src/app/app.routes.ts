import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './auth/auth-guard';

const authPage = () => import('./auth/auth-page/auth-page').then((file) => file.AuthPage);

export const routes: Routes = [
  { path: 'login', loadComponent: authPage, data: { mode: 'login' }, canActivate: [guestGuard] },
  {
    path: 'register',
    loadComponent: authPage,
    data: { mode: 'register' },
    canActivate: [guestGuard],
  },
  {
    path: 'tasks',
    loadComponent: () => import('./tasks/tasks-page/tasks-page').then((file) => file.TasksPage),
    canActivate: [authGuard],
  },
  {
    path: 'tasks/:id',
    loadComponent: () => import('./tasks/task-page/task-page').then((file) => file.TaskPage),
    canActivate: [authGuard],
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('./projects/projects-page/projects-page').then((file) => file.ProjectsPage),
    canActivate: [authGuard],
  },
  {
    path: 'projects/:id',
    loadComponent: () =>
      import('./projects/project-page/project-page').then((file) => file.ProjectPage),
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: 'tasks' },
];
