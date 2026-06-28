import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import { ThemeService } from './services/theme.service';
import { SidebarState } from './services/sidebar.state';
import { SidebarComponent } from './components/layout/sidebar.component';
import { TopbarComponent } from './components/layout/topbar.component';
import { TaskDetailPanelComponent } from './components/task-detail/task-detail-panel.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, TaskDetailPanelComponent],
  template: `
    @if (authService.isAuthenticated()) {
      <app-sidebar></app-sidebar>
      <app-topbar></app-topbar>
      <main
        class="mt-16 p-xl min-h-screen bg-surface transition-[margin-left] ease-out-quart"
        [style.margin-left.px]="sidebarState.collapsed() ? sidebarState.collapsedWidth : sidebarState.expandedWidth"
      >
        <router-outlet />
      </main>
      <app-task-detail-panel></app-task-detail-panel>
    } @else {
      <router-outlet />
    }
  `,
})
export class AppComponent {
  sidebarState = inject(SidebarState);
  authService = inject(AuthService);
  private themeService = inject(ThemeService);
}
