import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../services/task.service';
import { TaskDetailService } from '../../services/task-detail.service';
import { AuthService } from '../../services/auth.service';
import { ProjectService } from '../../services/project.service';
import { Task, TaskStatus } from '../../models/task.model';
import { Project } from '../../models/project.model';

@Component({
  selector: 'app-calendar-view',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <div class="p-2xl">
      <!-- Header Row -->
      <div class="flex items-center justify-between mb-xl">
        <h1 class="font-headline-lg text-on-surface">Calendar</h1>
        <div class="flex items-center gap-md">
          <!-- View toggle buttons -->
          <div class="flex items-center bg-surface-container-low rounded-lg p-xs">
            <a
              routerLink="/tasks"
              routerLinkActive="bg-primary text-on-primary shadow-level-1"
              class="flex items-center gap-xs px-md py-sm rounded-md text-on-surface-variant font-label-md transition-colors"
            >
              <span class="material-symbols-outlined text-[18px]">list_alt</span>
              List
            </a>
            <a
              routerLink="/tasks/calendar"
              routerLinkActive="bg-primary text-on-primary shadow-level-1"
              class="flex items-center gap-xs px-md py-sm rounded-md text-on-surface-variant font-label-md transition-colors"
            >
              <span class="material-symbols-outlined text-[18px]">calendar_month</span>
              Calendar
            </a>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="flex flex-wrap items-center gap-md mb-lg">
        <button
          (click)="myTasksOnly = !myTasksOnly"
          class="flex items-center gap-xs px-md py-sm rounded-lg font-label-md transition-colors"
          [class.bg-primary-container]="myTasksOnly"
          [class.text-on-primary-container]="myTasksOnly"
          [class.bg-surface-container-low]="!myTasksOnly"
          [class.text-on-surface-variant]="!myTasksOnly"
          [class.border]="!myTasksOnly"
          [class.border-outline-variant]="!myTasksOnly"
        >
          <span class="material-symbols-outlined text-[18px]">person</span>
          My Tasks
        </button>

        <div class="relative">
          <select
            #projSelect
            (change)="filterByProject(projSelect.value)"
            class="appearance-none bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm pr-xl font-body-md text-on-surface outline-none focus:border-primary transition-colors min-w-[160px]"
          >
            <option value="">All Projects</option>
            @for (proj of projects; track proj.id) {
              <option [value]="proj.id">{{ proj.name }}</option>
            }
          </select>
          <span class="material-symbols-outlined absolute right-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px] pointer-events-none">expand_more</span>
        </div>
      </div>

      <!-- Month Navigation -->
      <div class="flex items-center justify-between mb-lg">
        <button
          (click)="prevMonth()"
          class="flex items-center gap-xs px-md py-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors font-label-md"
        >
          <span class="material-symbols-outlined text-[18px]">chevron_left</span>
          Previous
        </button>
        <h2 class="font-headline-sm text-on-surface">{{ monthYearLabel }}</h2>
        <button
          (click)="nextMonth()"
          class="flex items-center gap-xs px-md py-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors font-label-md"
        >
          Next
          <span class="material-symbols-outlined text-[18px]">chevron_right</span>
        </button>
      </div>

      <!-- Calendar Grid -->
      <div class="rounded-xl border border-outline-variant overflow-hidden bg-surface mb-xl">
        <!-- Week day headers -->
        <div class="grid grid-cols-7 border-b border-outline-variant">
          @for (day of weekDays; track day) {
            <div class="px-md py-sm font-label-sm text-on-surface-variant text-center bg-surface-container-low">
              {{ day }}
            </div>
          }
        </div>

        <!-- Calendar weeks -->
        @for (week of calendarGrid; track $index) {
          <div class="grid grid-cols-7">
            @for (date of week; track $index) {
              <div
                (click)="selectDate(date)"
                class="min-h-[100px] p-sm border-b border-r border-outline-variant cursor-pointer transition-colors flex flex-col"
                [class]="getDayCellClass(date)"
              >
                <!-- Day number -->
                <span
                  class="text-xs font-medium mb-xs self-start"
                  [class.text-on-primary-fixed]="isToday(date)"
                >
                  {{ date.getDate() }}
                </span>

                <!-- Task dots -->
                <div class="flex flex-wrap gap-[3px] mt-auto">
                  @for (task of getTasksForDate(date).slice(0, 3); track task.id) {
                    <div
                      class="w-[6px] h-[6px] rounded-full"
                      [class]="getStatusDotClass(task.status)"
                      [title]="task.title"
                    ></div>
                  }
                  @if (getTasksForDate(date).length > 3) {
                    <span class="text-[10px] text-on-surface-variant font-medium leading-none">+{{ getTasksForDate(date).length - 3 }}</span>
                  }
                </div>
              </div>
            }
          </div>
        }
      </div>

      <!-- Mini Task List for Selected Day -->
      <div class="rounded-xl border border-outline-variant bg-surface">
        <div class="px-lg py-md border-b border-outline-variant bg-surface-container-low">
          <h3 class="font-label-md text-on-surface">
            Tasks for {{ selectedDate | date:'fullDate' }}
          </h3>
        </div>
        <div class="p-lg">
          @if (tasksForSelectedDate.length === 0) {
            <div class="flex flex-col items-center justify-center py-xl">
              <span class="material-symbols-outlined text-2xl text-on-surface-variant/40 mb-sm">event_busy</span>
              <p class="font-body-sm text-on-surface-variant">No tasks for this day</p>
            </div>
          } @else {
            <div class="space-y-sm">
              @for (task of tasksForSelectedDate; track task.id) {
                <div class="flex items-center gap-md px-md py-sm rounded-lg hover:bg-surface-container-low transition-colors cursor-pointer" (click)="openTaskDetail(task.id)">
                  <span [class]="'material-symbols-outlined text-[18px] ' + getStatusIconClass(task.status)">
                    {{ getStatusIcon(task.status) }}
                  </span>
                  <span class="font-body-md text-on-surface truncate flex-1 min-w-0">{{ task.title }}</span>
                  @if (task.dueDate) {
                    <span class="font-body-sm text-on-surface-variant shrink-0">{{ task.dueDate | date:'shortTime' }}</span>
                  }
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class CalendarViewComponent implements OnInit {
  private taskService = inject(TaskService);
  private taskDetailService = inject(TaskDetailService);
  private authService = inject(AuthService);
  private projectService = inject(ProjectService);

  currentMonth: Date = new Date();
  selectedDate: Date = new Date();
  tasks: Task[] = [];
  projects: Project[] = [];
  myTasksOnly = false;
  selectedProjectId = '';
  currentUserId = '';
  currentUserName = '';

  readonly weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  readonly monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  ngOnInit(): void {
    this.authService.currentUser$.subscribe((user) => {
      if (user) {
        this.currentUserId = user.id;
        this.currentUserName = user.name || '';
      }
    });
    this.loadProjects();
    this.loadTasks();
  }

  get monthYearLabel(): string {
    return `${this.monthNames[this.currentMonth.getMonth()]} ${this.currentMonth.getFullYear()}`;
  }

  get calendarGrid(): Date[][] {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    let startOffset = firstDay.getDay() - 1; // Monday = 0
    if (startOffset < 0) startOffset = 6;    // Sunday = 6

    const allDays: Date[] = [];

    // Previous month trailing days
    for (let i = startOffset - 1; i >= 0; i--) {
      allDays.push(new Date(year, month - 1, prevMonthDays - i));
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      allDays.push(new Date(year, month, d));
    }

    // Next month leading days to fill the grid
    let nextDay = 1;
    while (allDays.length % 7 !== 0) {
      allDays.push(new Date(year, month + 1, nextDay++));
    }

    // Split into weeks
    const weeks: Date[][] = [];
    for (let i = 0; i < allDays.length; i += 7) {
      weeks.push(allDays.slice(i, i + 7));
    }

    return weeks;
  }

  get tasksForSelectedDate(): Task[] {
    return this.getTasksForDate(this.selectedDate);
  }

  private loadTasks(): void {
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
      },
      error: (err) => console.error('Error loading tasks:', err),
    });
  }

  private loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (projects) => (this.projects = projects),
      error: (err) => console.error('Error loading projects:', err),
    });
  }

  filterByProject(projectId: string): void {
    this.selectedProjectId = projectId;
  }

  openTaskDetail(taskId: string): void {
    this.taskDetailService.openTask(taskId);
  }

  get filteredTasks(): Task[] {
    let result = this.tasks;
    if (this.myTasksOnly) {
      result = result.filter(
        (t) => t.createdBy === this.currentUserId || t.assignedTo === this.currentUserName
      );
    }
    if (this.selectedProjectId) {
      result = result.filter((t) => t.projectId === this.selectedProjectId);
    }
    return result;
  }

  prevMonth(): void {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() - 1, 1);
  }

  nextMonth(): void {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 1);
  }

  selectDate(date: Date): void {
    this.selectedDate = date;
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return date.getFullYear() === today.getFullYear() &&
           date.getMonth() === today.getMonth() &&
           date.getDate() === today.getDate();
  }

  isCurrentMonth(date: Date): boolean {
    return date.getMonth() === this.currentMonth.getMonth();
  }

  getDayCellClass(date: Date): string {
    const classes = [];
    if (this.isToday(date)) {
      classes.push('bg-primary-fixed', 'border-primary');
    } else {
      classes.push('bg-surface');
    }
    if (!this.isCurrentMonth(date)) {
      classes.push('text-on-surface-variant/50');
    } else {
      classes.push('text-on-surface');
    }
    return classes.join(' ');
  }

  getTasksForDate(date: Date): Task[] {
    return this.filteredTasks.filter((task) => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate.getFullYear() === date.getFullYear() &&
             taskDate.getMonth() === date.getMonth() &&
             taskDate.getDate() === date.getDate();
    });
  }

  getStatusIcon(status: TaskStatus): string {
    const icons: Record<TaskStatus, string> = {
      pending: 'radio_button_unchecked',
      in_progress: 'pending',
      review: 'rate_review',
      completed: 'check_circle',
    };
    return icons[status] || 'radio_button_unchecked';
  }

  getStatusIconClass(status: TaskStatus): string {
    const classes: Record<TaskStatus, string> = {
      pending: 'text-[#475569]',
      in_progress: 'text-[#1d4ed8]',
      review: 'text-[#7c3aed]',
      completed: 'text-[#16a34a]',
    };
    return classes[status] || '';
  }

  getStatusDotClass(status: TaskStatus): string {
    const classes: Record<TaskStatus, string> = {
      pending: 'bg-[#475569]',
      in_progress: 'bg-[#1d4ed8]',
      review: 'bg-[#7c3aed]',
      completed: 'bg-[#16a34a]',
    };
    return classes[status] || '';
  }
}
