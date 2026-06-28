import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ThemeService } from '../../services/theme.service';

interface WorkspaceSettings {
  workspaceName: string;
  defaultView: 'list' | 'kanban' | 'calendar';
  emailDigests: boolean;
  taskReminders: boolean;
  weeklyReports: boolean;
  theme: 'light' | 'dark' | 'system';
}

const STORAGE_KEY = 'workspace_config';

const DEFAULT_SETTINGS: WorkspaceSettings = {
  workspaceName: 'My Workspace',
  defaultView: 'list',
  emailDigests: false,
  taskReminders: true,
  weeklyReports: false,
  theme: 'system',
};

@Component({
  selector: 'app-workspace-config',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="p-xl max-w-3xl mx-auto">
      <h1 class="font-headline-xl text-on-surface mb-xl">Workspace Settings</h1>

      <!-- Settings card -->
      <div class="bg-surface rounded-xl p-xl shadow-level-1 flex flex-col gap-xl">

        <!-- Section 1: General -->
        <section>
          <h2 class="font-headline-sm text-on-surface mb-md">General</h2>
          <div class="flex flex-col gap-md">
            <!-- Workspace name -->
            <div class="flex flex-col gap-xs">
              <label class="font-label-md text-on-surface-variant">Workspace Name</label>
              <input
                [(ngModel)]="settings.workspaceName"
                placeholder="Enter workspace name"
                class="max-w-sm px-md py-sm rounded-lg border border-outline-variant bg-surface-container-low text-on-surface font-body-md focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <!-- Default view -->
            <div class="flex flex-col gap-xs">
              <label class="font-label-md text-on-surface-variant">Default View</label>
              <div class="flex gap-xs">
                <button
                  (click)="settings.defaultView = 'list'"
                  [class.bg-primary]="settings.defaultView === 'list'"
                  [class.text-on-primary]="settings.defaultView === 'list'"
                  [class.bg-surface-container-high]="settings.defaultView !== 'list'"
                  [class.text-on-surface-variant]="settings.defaultView !== 'list'"
                  class="px-md py-sm rounded-lg font-label-md hover:brightness-110 transition-all border border-outline-variant"
                >
                  List
                </button>
                <button
                  (click)="settings.defaultView = 'kanban'"
                  [class.bg-primary]="settings.defaultView === 'kanban'"
                  [class.text-on-primary]="settings.defaultView === 'kanban'"
                  [class.bg-surface-container-high]="settings.defaultView !== 'kanban'"
                  [class.text-on-surface-variant]="settings.defaultView !== 'kanban'"
                  class="px-md py-sm rounded-lg font-label-md hover:brightness-110 transition-all border border-outline-variant"
                >
                  Kanban
                </button>
                <button
                  (click)="settings.defaultView = 'calendar'"
                  [class.bg-primary]="settings.defaultView === 'calendar'"
                  [class.text-on-primary]="settings.defaultView === 'calendar'"
                  [class.bg-surface-container-high]="settings.defaultView !== 'calendar'"
                  [class.text-on-surface-variant]="settings.defaultView !== 'calendar'"
                  class="px-md py-sm rounded-lg font-label-md hover:brightness-110 transition-all border border-outline-variant"
                >
                  Calendar
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Divider -->
        <div class="h-px bg-outline-variant"></div>

        <!-- Section 2: Notifications -->
        <section>
          <h2 class="font-headline-sm text-on-surface mb-md">Notifications</h2>
          <div class="flex flex-col gap-md">
            <!-- Email digests -->
            <div class="flex items-center justify-between">
              <div>
                <p class="font-label-md text-on-surface">Email digests</p>
                <p class="font-body-sm text-on-surface-variant">Receive a daily summary of task updates</p>
              </div>
              <button
                (click)="settings.emailDigests = !settings.emailDigests"
                [class.bg-primary]="settings.emailDigests"
                [class.bg-surface-container-high]="!settings.emailDigests"
                class="relative w-12 h-7 rounded-full transition-colors"
              >
                <span
                  [class.translate-x-[22px]]="settings.emailDigests"
                  [class.translate-x-[2px]]="!settings.emailDigests"
                  class="absolute top-[2px] w-6 h-6 rounded-full bg-surface shadow-level-1 transition-transform"
                ></span>
              </button>
            </div>

            <!-- Task reminders -->
            <div class="flex items-center justify-between">
              <div>
                <p class="font-label-md text-on-surface">Task reminders</p>
                <p class="font-body-sm text-on-surface-variant">Get notified before task deadlines</p>
              </div>
              <button
                (click)="settings.taskReminders = !settings.taskReminders"
                [class.bg-primary]="settings.taskReminders"
                [class.bg-surface-container-high]="!settings.taskReminders"
                class="relative w-12 h-7 rounded-full transition-colors"
              >
                <span
                  [class.translate-x-[22px]]="settings.taskReminders"
                  [class.translate-x-[2px]]="!settings.taskReminders"
                  class="absolute top-[2px] w-6 h-6 rounded-full bg-surface shadow-level-1 transition-transform"
                ></span>
              </button>
            </div>

            <!-- Weekly reports -->
            <div class="flex items-center justify-between">
              <div>
                <p class="font-label-md text-on-surface">Weekly reports</p>
                <p class="font-body-sm text-on-surface-variant">Receive weekly productivity insights</p>
              </div>
              <button
                (click)="settings.weeklyReports = !settings.weeklyReports"
                [class.bg-primary]="settings.weeklyReports"
                [class.bg-surface-container-high]="!settings.weeklyReports"
                class="relative w-12 h-7 rounded-full transition-colors"
              >
                <span
                  [class.translate-x-[22px]]="settings.weeklyReports"
                  [class.translate-x-[2px]]="!settings.weeklyReports"
                  class="absolute top-[2px] w-6 h-6 rounded-full bg-surface shadow-level-1 transition-transform"
                ></span>
              </button>
            </div>
          </div>
        </section>

        <!-- Divider -->
        <div class="h-px bg-outline-variant"></div>

        <!-- Section 3: Appearance -->
        <section>
          <h2 class="font-headline-sm text-on-surface mb-md">Appearance</h2>
          <div class="flex flex-col gap-xs">
            <label class="font-label-md text-on-surface-variant mb-xs">Theme</label>
            <div class="flex gap-xs">
              <button
                (click)="settings.theme = 'light'"
                [class.bg-primary]="settings.theme === 'light'"
                [class.text-on-primary]="settings.theme === 'light'"
                [class.bg-surface-container-high]="settings.theme !== 'light'"
                [class.text-on-surface-variant]="settings.theme !== 'light'"
                class="flex items-center gap-sm px-md py-sm rounded-lg font-label-md hover:brightness-110 transition-all border border-outline-variant"
              >
                <span class="material-symbols-outlined">light_mode</span>
                Light
              </button>
              <button
                (click)="settings.theme = 'dark'"
                [class.bg-primary]="settings.theme === 'dark'"
                [class.text-on-primary]="settings.theme === 'dark'"
                [class.bg-surface-container-high]="settings.theme !== 'dark'"
                [class.text-on-surface-variant]="settings.theme !== 'dark'"
                class="flex items-center gap-sm px-md py-sm rounded-lg font-label-md hover:brightness-110 transition-all border border-outline-variant"
              >
                <span class="material-symbols-outlined">dark_mode</span>
                Dark
              </button>
              <button
                (click)="settings.theme = 'system'"
                [class.bg-primary]="settings.theme === 'system'"
                [class.text-on-primary]="settings.theme === 'system'"
                [class.bg-surface-container-high]="settings.theme !== 'system'"
                [class.text-on-surface-variant]="settings.theme !== 'system'"
                class="flex items-center gap-sm px-md py-sm rounded-lg font-label-md hover:brightness-110 transition-all border border-outline-variant"
              >
                <span class="material-symbols-outlined">settings</span>
                System
              </button>
            </div>
          </div>
        </section>

        <!-- Divider -->
        <div class="h-px bg-outline-variant"></div>

        <!-- Section 4: Danger Zone -->
        <section>
          <h2 class="font-headline-sm text-on-surface mb-md">Danger Zone</h2>
          <div class="rounded-lg border border-error bg-error-container/10 p-md flex items-center justify-between">
            <div>
              <p class="font-label-md text-error">Delete Workspace</p>
              <p class="font-body-sm text-on-surface-variant">Permanently delete your workspace and all associated data</p>
            </div>
            <button
              (click)="openDeleteDialog()"
              class="px-md py-sm rounded-lg bg-error text-on-error font-label-md hover:brightness-110 transition-all"
            >
              Delete Workspace
            </button>
          </div>
        </section>
      </div>

      <!-- Save button -->
      <div class="flex justify-end mt-xl">
        <button
          (click)="saveSettings()"
          class="btn-press px-lg py-sm rounded-lg bg-primary text-on-primary font-label-md hover:brightness-110 transition-all"
        >
          Save Settings
        </button>
      </div>

      <!-- Saved toast -->
      @if (showSavedToast()) {
        <div class="fixed bottom-xl right-xl bg-surface rounded-xl p-md shadow-level-2 border border-outline-variant flex items-center gap-sm animate-fade-in">
          <span class="material-symbols-outlined text-primary text-sm">check_circle</span>
          <span class="font-body-md text-on-surface">Settings saved</span>
        </div>
      }

      <!-- Delete confirmation dialog -->
      @if (showDeleteDialog()) {
        <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50" (click)="closeDeleteDialog()">
          <div class="bg-surface rounded-xl p-xl shadow-level-2 max-w-sm w-full mx-md" (click)="$event.stopPropagation()">
            <div class="flex items-center gap-md mb-md">
              <div class="w-10 h-10 rounded-full bg-error-container flex items-center justify-center">
                <span class="material-symbols-outlined text-error">delete</span>
              </div>
              <div>
                <h2 class="font-headline-sm text-on-surface">Delete Workspace</h2>
                <p class="font-body-sm text-on-surface-variant">This action cannot be undone.</p>
              </div>
            </div>
            <p class="font-body-md text-on-surface mb-lg">Are you sure you want to delete this workspace? All data will be permanently removed.</p>
            <div class="flex items-center justify-end gap-sm">
              <button
                (click)="closeDeleteDialog()"
                class="px-md py-sm rounded-lg border border-outline-variant text-on-surface font-label-md hover:bg-surface-container-low transition-colors"
              >
                Cancel
              </button>
              <button
                (click)="confirmDeleteWorkspace()"
                class="px-md py-sm rounded-lg bg-error text-on-error font-label-md hover:brightness-110 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    @keyframes fade-in {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in {
      animation: fade-in 0.3s ease-out;
    }
  `]
})
export class WorkspaceConfigComponent implements OnInit {
  settings: WorkspaceSettings = { ...DEFAULT_SETTINGS };
  showSavedToast = signal(false);
  showDeleteDialog = signal(false);
  private themeService = inject(ThemeService);

  ngOnInit(): void {
    this.loadSettings();
  }

  loadSettings(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<WorkspaceSettings>;
        this.settings = { ...DEFAULT_SETTINGS, ...parsed };
      }
    } catch {
      this.settings = { ...DEFAULT_SETTINGS };
    }
  }

  saveSettings(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    this.themeService.applyTheme(this.settings.theme);
    this.showSavedToast.set(true);
    setTimeout(() => this.showSavedToast.set(false), 3000);
  }

  openDeleteDialog(): void {
    this.showDeleteDialog.set(true);
  }

  closeDeleteDialog(): void {
    this.showDeleteDialog.set(false);
  }

  confirmDeleteWorkspace(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.settings = { ...DEFAULT_SETTINGS };
    this.themeService.applyTheme(this.settings.theme);
    this.showDeleteDialog.set(false);
    this.showSavedToast.set(true);
    setTimeout(() => this.showSavedToast.set(false), 3000);
  }
}
