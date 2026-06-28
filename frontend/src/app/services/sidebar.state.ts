import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SidebarState {
  collapsed = signal(false);
  readonly collapsedWidth = 64;
  readonly expandedWidth = 280;

  toggle(): void {
    this.collapsed.update((v) => !v);
  }
}
