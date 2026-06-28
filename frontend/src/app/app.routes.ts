import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', loadComponent: () => import('./components/register/register.component').then(m => m.RegisterComponent) },
  { path: 'forgot-password', loadComponent: () => import('./components/password-recovery/password-recovery.component').then(m => m.PasswordRecoveryComponent) },
  { path: 'dashboard', loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent), canActivate: [authGuard] },
  { path: 'tasks', loadComponent: () => import('./components/task-list/task-list-view.component').then(m => m.TaskListViewComponent), canActivate: [authGuard] },
  { path: 'tasks/calendar', loadComponent: () => import('./components/task-list/calendar-view.component').then(m => m.CalendarViewComponent), canActivate: [authGuard] },
  { path: 'tasks/kanban', loadComponent: () => import('./components/kanban/kanban-board.component').then(m => m.KanbanBoardComponent), canActivate: [authGuard] },
  { path: 'projects', loadComponent: () => import('./components/projects/project-list.component').then(m => m.ProjectListComponent), canActivate: [authGuard] },
  { path: 'workspace-config', loadComponent: () => import('./components/workspace-config/workspace-config.component').then(m => m.WorkspaceConfigComponent), canActivate: [authGuard] },
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/dashboard' },
];
