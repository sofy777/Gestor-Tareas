import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DashboardService, DashboardData } from '../../services/dashboard.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe],
  template: `
    <!-- Loading State -->
    @if (loading) {
      <div class="p-xl animate-pulse">
        <!-- Greeting skeleton -->
        <div class="h-8 w-72 bg-surface-container-high rounded-lg mb-xl"></div>

        <!-- Metric cards skeleton -->
        <div class="grid grid-cols-4 gap-md mb-xl">
          @for (i of [1,2,3,4]; track i) {
            <div class="bg-surface rounded-xl p-md border border-outline-variant shadow-level-1">
              <div class="flex items-center gap-md">
                <div class="w-12 h-12 rounded-full bg-surface-container-high"></div>
                <div class="flex-1">
                  <div class="h-7 w-16 bg-surface-container-high rounded mb-xs"></div>
                  <div class="h-4 w-24 bg-surface-container-high rounded"></div>
                </div>
              </div>
            </div>
          }
        </div>

        <!-- Two-column skeleton -->
        <div class="flex gap-xl mb-xl">
          <div class="flex-[2]">
            <div class="bg-surface rounded-xl p-md border border-outline-variant shadow-level-1">
              <div class="h-6 w-40 bg-surface-container-high rounded mb-md"></div>
              @for (i of [1,2,3]; track i) {
                <div class="h-16 bg-surface-container-high rounded-lg mb-sm"></div>
              }
            </div>
          </div>
          <div class="flex-[1]">
            <div class="bg-surface rounded-xl p-md border border-outline-variant shadow-level-1">
              <div class="h-6 w-36 bg-surface-container-high rounded mb-md"></div>
              @for (i of [1,2,3,4]; track i) {
                <div class="h-12 bg-surface-container-high rounded-lg mb-sm"></div>
              }
            </div>
          </div>
        </div>

        <!-- Chart skeleton -->
        <div class="bg-surface rounded-xl p-md border border-outline-variant shadow-level-1">
          <div class="h-6 w-48 bg-surface-container-high rounded mb-md"></div>
          <div class="flex items-end gap-md h-[120px]">
            @for (i of [1,2,3,4,5,6,7]; track i) {
              <div class="flex-1 bg-surface-container-high rounded-t-md" [style.height.px]="40 + i * 10"></div>
            }
          </div>
        </div>
      </div>
    }

    <!-- Error State -->
    @if (error) {
      <div class="p-xl flex flex-col items-center justify-center min-h-[400px]">
        <span class="material-symbols-outlined text-[48px] text-error mb-md">error_outline</span>
        <h3 class="font-headline-sm text-on-surface mb-sm">Something went wrong</h3>
        <p class="font-body-md text-on-surface-variant mb-lg text-center max-w-md">{{ error }}</p>
        <button
          (click)="loadDashboard()"
          class="btn-press px-lg py-sm bg-primary text-on-primary rounded-lg font-label-md hover:opacity-90 transition-[opacity,transform]"
        >
          Try Again
        </button>
      </div>
    }

    <!-- Dashboard Content -->
    @if (!loading && !error) {
      <div class="p-xl">
        <!-- Greeting -->
        <div class="mb-xl">
          <h1 class="font-headline-lg text-on-surface">Dashboard</h1>
          <p class="font-body-md text-on-surface-variant mt-xs">
            {{ greeting }}, {{ currentUserName }}
          </p>
        </div>

        <!-- Metric Cards -->
        <div class="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-5 gap-md mb-xl">
          <!-- Total Tasks -->
          <div class="bg-surface rounded-xl p-md shadow-level-1 border border-outline-variant">
            <div class="flex items-center gap-md">
              <div class="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center">
                <span class="material-symbols-outlined text-on-primary-fixed">assignment</span>
              </div>
              <div>
                <p class="font-headline-lg text-on-surface">{{ dashboardData?.totalTasks ?? 0 }}</p>
                <p class="font-body-sm text-on-surface-variant">Total Tasks</p>
              </div>
            </div>
          </div>

          <!-- In Progress -->
          <div class="bg-surface rounded-xl p-md shadow-level-1 border border-outline-variant">
            <div class="flex items-center gap-md">
              <div class="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center">
                <span class="material-symbols-outlined text-on-surface-variant">hourglass_top</span>
              </div>
              <div>
                <p class="font-headline-lg text-on-surface">{{ dashboardData?.inProgress ?? 0 }}</p>
                <p class="font-body-sm text-on-surface-variant">In Progress</p>
              </div>
            </div>
          </div>

          <!-- Review -->
          <div class="bg-surface rounded-xl p-md shadow-level-1 border border-outline-variant">
            <div class="flex items-center gap-md">
              <div class="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center">
                <span class="material-symbols-outlined text-on-surface-variant">rate_review</span>
              </div>
              <div>
                <p class="font-headline-lg text-on-surface">{{ dashboardData?.review ?? 0 }}</p>
                <p class="font-body-sm text-on-surface-variant">Review</p>
              </div>
            </div>
          </div>

          <!-- Completed -->
          <div class="bg-surface rounded-xl p-md shadow-level-1 border border-outline-variant">
            <div class="flex items-center gap-md">
              <div class="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center">
                <span class="material-symbols-outlined text-on-surface-variant">check_circle</span>
              </div>
              <div>
                <p class="font-headline-lg text-on-surface">{{ dashboardData?.completed ?? 0 }}</p>
                <p class="font-body-sm text-on-surface-variant">Completed</p>
              </div>
            </div>
          </div>

          <!-- Overdue -->
          <div class="bg-surface rounded-xl p-md shadow-level-1 border border-outline-variant">
            <div class="flex items-center gap-md">
              <div class="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center">
                <span class="material-symbols-outlined text-on-surface-variant">warning</span>
              </div>
              <div>
                <p class="font-headline-lg text-on-surface">{{ dashboardData?.overdue ?? 0 }}</p>
                <p class="font-body-sm text-on-surface-variant">Overdue</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Two-Column Section -->
        <div class="flex gap-xl mb-xl flex-col lg:flex-row">
          <!-- Priority Tasks -->
          <div class="flex-[2]">
            <div class="bg-surface rounded-xl p-md border border-outline-variant shadow-level-1 h-full">
              <div class="flex items-center gap-sm mb-md">
                <span class="material-symbols-outlined text-error">priority_high</span>
                <h2 class="font-headline-sm text-on-surface">Priority Tasks</h2>
              </div>

              @if (priorityTasks.length === 0) {
                <div class="flex flex-col items-center justify-center py-2xl text-center">
                  <span class="material-symbols-outlined text-[48px] text-on-surface-variant mb-sm">task_alt</span>
                  <p class="font-body-md text-on-surface-variant">No high priority tasks</p>
                </div>
              }

              @for (task of priorityTasks; track task) {
                <div
                  class="flex items-center gap-md py-sm px-sm mb-sm rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
                >
                  <span class="w-2 h-2 rounded-full shrink-0" [class]="getPriorityDotClass(task.priority)"></span>
                  <div class="flex-1 min-w-0">
                    <p class="font-label-md text-on-surface truncate">{{ task.title }}</p>
                    <p class="font-body-sm text-on-surface-variant">
                      Due: {{ task.dueDate | date:'MMM d, y' }}
                    </p>
                  </div>
                  <div class="flex items-center gap-sm flex-shrink-0">
                    @if (task.assignee) {
                      <span class="font-body-sm text-on-surface-variant">{{ task.assignee }}</span>
                    }
                    <span class="font-label-sm text-on-surface-variant">{{ task.priority }}</span>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Recent Activity -->
          <div class="flex-[1]">
            <div class="bg-surface rounded-xl p-md border border-outline-variant shadow-level-1 h-full">
              <div class="flex items-center gap-sm mb-md">
                <span class="material-symbols-outlined text-on-surface-variant">history</span>
                <h2 class="font-headline-sm text-on-surface">Recent Activity</h2>
              </div>

              @if (recentActivity.length === 0) {
                <div class="flex flex-col items-center justify-center py-2xl text-center">
                  <span class="material-symbols-outlined text-[48px] text-on-surface-variant mb-sm">history_toggle_off</span>
                  <p class="font-body-md text-on-surface-variant">No recent activity</p>
                </div>
              }

              <div class="flex flex-col gap-sm">
                @for (activity of recentActivity; track activity) {
                  <div class="flex items-start gap-md py-sm border-b border-outline-variant last:border-b-0">
                    <div class="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center flex-shrink-0 mt-[2px]">
                      @if (activity.action === 'created') {
                        <span class="material-symbols-outlined text-[18px] text-primary">add_circle</span>
                      } @else if (activity.action === 'completed') {
                        <span class="material-symbols-outlined text-[18px] text-[#2e7d32]">check_circle</span>
                      } @else if (activity.action === 'updated') {
                        <span class="material-symbols-outlined text-[18px] text-[#e65100]">edit</span>
                      } @else {
                        <span class="material-symbols-outlined text-[18px] text-on-surface-variant">circle</span>
                      }
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class="font-body-sm text-on-surface">
                        <span class="font-medium">{{ formatAction(activity.action) }}</span>
                        {{ activity.taskTitle }}
                      </p>
                      <p class="font-body-sm text-on-surface-variant">{{ timeAgo(activity.timestamp) }}</p>
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>

        <!-- Weekly Completion Bar Chart -->
        <div class="bg-surface rounded-xl p-md border border-outline-variant shadow-level-1">
          <div class="flex items-center gap-sm mb-lg">
            <span class="material-symbols-outlined text-on-surface-variant">bar_chart</span>
            <h2 class="font-headline-sm text-on-surface">Weekly Completion</h2>
          </div>

          <div class="flex items-end justify-between gap-md h-[140px] px-sm">
            @for (item of weeklyChartData; track item.label) {
              <div class="flex-1 flex flex-col items-center gap-sm h-full justify-end">
                <span class="font-label-sm text-on-surface-variant">{{ item.value }}</span>
                <div
                  class="w-full max-w-[48px] rounded-t-md bg-primary-fixed hover:bg-primary transition-colors cursor-pointer"
                  [style.height.px]="item.height"
                  [style.min-height.px]="item.value > 0 ? '4' : '0'"
                ></div>
                <span class="font-label-sm text-on-surface-variant">{{ item.label }}</span>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      @keyframes shimmer {
        0% { background-position: -200px 0; }
        100% { background-position: calc(200px + 100%) 0; }
      }
    `
  ]
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private authService = inject(AuthService);

  dashboardData: DashboardData | null = null;
  loading = true;
  error: string | null = null;

  currentUserName = 'User';
  greeting = 'Good morning';

  get priorityTasks(): any[] {
    return this.dashboardData?.priorityTasks ?? [];
  }

  get recentActivity(): { action: string; taskTitle: string; timestamp: string }[] {
    return this.dashboardData?.recentActivity ?? [];
  }

  weeklyChartData: { label: string; value: number; height: number }[] = [];

  private dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  ngOnInit(): void {
    // Get current user info for greeting
    this.authService.currentUser$.subscribe((user) => {
      if (user?.name) {
        this.currentUserName = user.name;
      }
    });

    this.setGreeting();
    this.loadDashboard();
  }

  private setGreeting(): void {
    const hour = new Date().getHours();
    if (hour < 12) {
      this.greeting = 'Good morning';
    } else if (hour < 18) {
      this.greeting = 'Good afternoon';
    } else {
      this.greeting = 'Good evening';
    }
  }

  loadDashboard(): void {
    this.loading = true;
    this.error = null;

    this.dashboardService.getDashboard().subscribe({
      next: (data) => {
        this.dashboardData = data;
        this.buildChartData(data.weeklyCompletion);
        this.loading = false;
      },
      error: (err) => {
        this.error = err.message || 'Failed to load dashboard data. Please try again.';
        this.loading = false;
      },
    });
  }

  private buildChartData(weeklyData: number[]): void {
    const maxValue = Math.max(...weeklyData, 1);
    this.weeklyChartData = weeklyData.map((value, index) => ({
      label: this.dayLabels[index % 7],
      value,
      height: Math.round((value / maxValue) * 120),
    }));
  }

  getPriorityDotClass(priority: string): string {
    const dots: Record<string, string> = {
      high: 'bg-[#dc2626]',
      medium: 'bg-[#f59e0b]',
      low: 'bg-[#16a34a]',
    };
    return dots[priority] || 'bg-surface-container-high';
  }

  formatAction(action: string): string {
    switch (action) {
      case 'created':
        return 'Created';
      case 'completed':
        return 'Completed';
      case 'updated':
        return 'Updated';
      case 'deleted':
        return 'Deleted';
      default:
        return action;
    }
  }

  timeAgo(timestamp: string): string {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}
