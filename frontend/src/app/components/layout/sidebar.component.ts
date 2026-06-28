import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SidebarState } from '../../services/sidebar.state';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside
      class="h-screen fixed left-0 top-0 bg-surface border-r border-outline-variant flex flex-col z-30 overflow-hidden transition-[width] ease-out-quart"
      [style.width.px]="sidebarState.collapsed() ? sidebarState.collapsedWidth : sidebarState.expandedWidth"
    >
      <!-- Brand -->
      <div class="flex items-center gap-sm mb-2xl px-md shrink-0" [class.justify-center]="sidebarState.collapsed()">
        <div class="w-9 h-9 bg-primary-container rounded-xl flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-on-primary-container text-xl" style="font-variation-settings:'FILL'1">tactic</span>
        </div>
        <span class="font-headline-sm text-primary font-bold truncate transition-opacity duration-200" [class.opacity-0]="sidebarState.collapsed()">TaskFlow</span>
      </div>

      <!-- Navigation -->
      <nav class="flex flex-col gap-xs px-sm flex-1 overflow-hidden">
        @for (item of navItems; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-primary-fixed text-on-primary-fixed font-semibold"
            [routerLinkActiveOptions]="{ exact: true }"
            [class.justify-center]="sidebarState.collapsed()"
            class="flex items-center gap-md px-sm py-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors whitespace-nowrap"
            [title]="sidebarState.collapsed() ? item.label : ''"
          >
            <span class="material-symbols-outlined shrink-0">{{ item.icon }}</span>
            <span class="font-label-md truncate transition-opacity duration-200" [class.opacity-0]="sidebarState.collapsed()">{{ item.label }}</span>
          </a>
        }
      </nav>

      <!-- Bottom section -->
      <div class="flex flex-col gap-xs border-t border-outline-variant pt-sm px-sm pb-md">
        <!-- Collapse toggle -->
        <button
          (click)="sidebarState.toggle()"
          [class.justify-center]="sidebarState.collapsed()"
          class="flex items-center gap-md px-sm py-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors w-full"
          [title]="sidebarState.collapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
        >
          <span class="material-symbols-outlined shrink-0 transition-transform duration-300">
            {{ sidebarState.collapsed() ? 'chevron_right' : 'chevron_left' }}
          </span>
          <span class="font-label-md truncate transition-opacity duration-200" [class.opacity-0]="sidebarState.collapsed()">Collapse</span>
        </button>

        <button
          (click)="logout()"
          [class.justify-center]="sidebarState.collapsed()"
          class="flex items-center gap-md px-sm py-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors w-full"
          [title]="sidebarState.collapsed() ? 'Cerrar sesion' : ''"
        >
          <span class="material-symbols-outlined shrink-0">logout</span>
          <span class="font-label-md truncate transition-opacity duration-200" [class.opacity-0]="sidebarState.collapsed()">Cerrar sesion</span>
        </button>
      </div>
    </aside>
  `,
})
export class SidebarComponent {
  sidebarState = inject(SidebarState);
  authService = inject(AuthService);

  navItems = [
    { path: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { path: '/tasks', icon: 'calendar_today', label: 'List / Calendar' },
    { path: '/tasks/kanban', icon: 'view_column', label: 'Kanban' },
    { path: '/projects', icon: 'folder', label: 'Projects' },
    { path: '/workspace-config', icon: 'settings', label: 'Workspace' },
  ];

  logout(): void {
    this.authService.logout();
  }
}
