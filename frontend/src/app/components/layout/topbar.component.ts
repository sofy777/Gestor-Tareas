import { Component, OnInit, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { SidebarState } from '../../services/sidebar.state';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-topbar',
  standalone: true,
  template: `
    <header
      class="h-16 fixed top-0 right-0 bg-surface/80 backdrop-blur-md border-b border-outline-variant flex items-center justify-between px-xl z-20 transition-[left] ease-out-quart"
      [style.left.px]="sidebarState.collapsed() ? sidebarState.collapsedWidth : sidebarState.expandedWidth"
    >
      <div>
        <h2 class="font-headline-sm text-on-surface">Welcome back, {{ currentUser?.name || 'User' }}</h2>
      </div>
      <div class="flex items-center gap-lg">
        <button class="relative p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors">
          <span class="material-symbols-outlined">notifications</span>
          <span class="absolute top-1 right-1 w-2 h-2 bg-error rounded-full"></span>
        </button>
        @if (currentUser) {
          <div class="flex items-center gap-sm">
            @if (currentUser.avatarUrl) {
              <img [src]="currentUser.avatarUrl" alt="Avatar" class="w-8 h-8 rounded-full object-cover">
            } @else {
              <div class="w-8 h-8 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center font-label-md">
                {{ currentUser.name.charAt(0) }}
              </div>
            }
            <span class="font-body-sm text-on-surface font-medium">{{ currentUser.name }}</span>
          </div>
        }
      </div>
    </header>
  `,
})
export class TopbarComponent implements OnInit {
  sidebarState = inject(SidebarState);
  authService = inject(AuthService);
  currentUser: User | null = null;

  ngOnInit(): void {
    this.authService.currentUser$.subscribe((user) => {
      this.currentUser = user;
    });
  }
}
