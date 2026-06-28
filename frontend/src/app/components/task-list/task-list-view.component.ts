import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { ProjectService } from '../../services/project.service';
import { TaskDetailService } from '../../services/task-detail.service';
import { Task, CreateTaskDto, UpdateTaskDto } from '../../models/task.model';
import { Project } from '../../models/project.model';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-list-view',
  standalone: true,
  imports: [FormsModule, RouterLink, TaskFormComponent],
  template: `
    <div class="p-2xl">
      <!-- Header Row -->
      <div class="flex items-center justify-between mb-xl">
        <h1 class="font-headline-lg text-on-surface">My Tasks</h1>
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
          <!-- New Task button -->
          <button (click)="openNewTaskForm()" class="btn-press flex items-center gap-xs px-lg py-sm rounded-lg bg-primary text-on-primary font-label-md hover:opacity-90 transition-[opacity,transform]">
            <span class="material-symbols-outlined text-[18px]">add</span>
            New Task
          </button>
        </div>
      </div>

      <!-- Filter Bar -->
      <div class="flex flex-wrap items-center justify-between gap-lg mb-xl">
        <!-- Status filter chips -->
        <div class="flex items-center gap-xs">
          @for (chip of statusChips; track chip.value) {
            <button
              (click)="filterByStatus(chip.value)"
              [class]="chip.value === selectedStatus
                ? 'bg-primary-container text-on-primary-container font-semibold'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'"
              class="px-md py-xs rounded-full font-label-sm transition-colors"
            >
              {{ chip.label }}
            </button>
          }
        </div>
        <div class="flex items-center gap-md flex-wrap">
          <!-- My Tasks toggle -->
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

          <!-- Project filter -->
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

          <!-- Search input -->
          <div class="relative">
            <span class="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">search</span>
            <input
              [(ngModel)]="searchQuery"
              type="text"
              placeholder="Search tasks..."
              class="pl-xl pr-md py-sm rounded-lg border border-outline-variant bg-surface text-on-surface font-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all w-[200px]"
            />
          </div>
        </div>
      </div>

      <!-- Loading State: Skeleton Rows -->
      @if (loading) {
        <div class="rounded-xl border border-outline-variant overflow-hidden">
          <!-- Table header skeleton -->
          <div class="flex items-center px-lg py-md bg-surface-container-low border-b border-outline-variant">
            <div class="flex-[3]"><div class="h-3 bg-on-surface/10 rounded w-16"></div></div>
            <div class="flex-[1]"><div class="h-3 bg-on-surface/10 rounded w-12"></div></div>
            <div class="flex-[1]"><div class="h-3 bg-on-surface/10 rounded w-12"></div></div>
            <div class="flex-[1]"><div class="h-3 bg-on-surface/10 rounded w-12"></div></div>
            <div class="flex-[1]"><div class="h-3 bg-on-surface/10 rounded w-14"></div></div>
            <div class="w-10"></div>
          </div>
          @for (row of [1,2,3,4]; track row) {
            <div class="flex items-center px-lg py-lg bg-surface border-b border-outline-variant animate-pulse">
              <div class="flex-[3]"><div class="h-4 bg-on-surface/10 rounded w-3/5"></div></div>
              <div class="flex-[1]"><div class="h-5 bg-on-surface/10 rounded-full w-16"></div></div>
              <div class="flex-[1]"><div class="h-4 bg-on-surface/10 rounded w-10"></div></div>
              <div class="flex-[1]"><div class="h-4 bg-on-surface/10 rounded w-14"></div></div>
              <div class="flex-[1]"><div class="h-4 bg-on-surface/10 rounded w-16"></div></div>
              <div class="w-10"></div>
            </div>
          }
        </div>
      }

      <!-- Empty State -->
      @if (!loading && filteredTasks.length === 0) {
        <div class="flex flex-col items-center justify-center py-3xl px-xl rounded-xl border border-dashed border-outline-variant bg-surface">
          <div class="w-24 h-24 rounded-full bg-primary-container/30 flex items-center justify-center mb-lg">
            <span class="material-symbols-outlined text-4xl text-primary">task_alt</span>
          </div>
          @if (tasks.length === 0) {
            <h3 class="font-headline-sm text-on-surface mb-sm">No tasks yet</h3>
            <p class="font-body-md text-on-surface-variant mb-lg text-center">Create your first task to get started with managing your work.</p>
            <button (click)="openNewTaskForm()" class="btn-press flex items-center gap-xs px-lg py-sm rounded-lg bg-primary text-on-primary font-label-md hover:opacity-90 transition-[opacity,transform]">
              <span class="material-symbols-outlined text-[18px]">add</span>
              Create your first task
            </button>
          } @else {
            <h3 class="font-headline-sm text-on-surface mb-sm">No tasks match your filters</h3>
            <p class="font-body-md text-on-surface-variant mb-lg text-center">Try adjusting your status filter or search query.</p>
            <button (click)="filterByStatus('all'); searchQuery = ''" class="px-lg py-sm rounded-lg bg-primary-container text-on-primary-container font-label-md hover:opacity-90 transition-opacity">
              Clear filters
            </button>
          }
        </div>
      }

      <!-- Data Table -->
      @if (!loading && filteredTasks.length > 0) {
        <div class="rounded-xl border border-outline-variant overflow-hidden bg-surface">
          <!-- Table Header -->
          <div class="flex items-center px-lg py-md bg-surface-container-low border-b border-outline-variant">
            <div class="flex-[3] font-label-sm text-on-surface-variant">Task Title</div>
            <div class="flex-[1] font-label-sm text-on-surface-variant">Status</div>
            <div class="flex-[1] font-label-sm text-on-surface-variant">Priority</div>
            <div class="flex-[1] font-label-sm text-on-surface-variant">Due Date</div>
            <div class="flex-[1] font-label-sm text-on-surface-variant">Assignee</div>
            <div class="w-20"></div>
          </div>
          <!-- Table Rows -->
          @for (task of filteredTasks; track task.id) {
            <div
              (click)="openTaskDetail(task.id)"
              class="flex items-center px-lg py-lg bg-surface border-b border-outline-variant hover:bg-surface-container-low transition-colors cursor-pointer"
            >
              <!-- Title -->
              <div class="flex-[3] flex items-center gap-md min-w-0">
                @if (task.status === 'completed') {
                  <span class="material-symbols-outlined text-[#16a34a] text-[18px]">check_circle</span>
                } @else {
                  <span class="material-symbols-outlined text-on-surface-variant text-[18px]">radio_button_unchecked</span>
                }
                <span class="font-body-md text-on-surface truncate">{{ task.title }}</span>
              </div>
              <!-- Status -->
              <div class="flex-[1]">
                <span class="inline-flex items-center px-sm py-2xs rounded-full text-xs font-medium leading-none {{ getStatusClass(task.status) }}">
                  {{ getStatusLabel(task.status) }}
                </span>
              </div>
              <!-- Priority -->
              <div class="flex-[1] flex items-center gap-xs">
                <span class="w-2 h-2 rounded-full {{ getPriorityColor(task.priority) }}" [class.bg-current]="true"></span>
                <span class="font-body-sm text-on-surface">{{ getPriorityLabel(task.priority) }}</span>
              </div>
              <!-- Due Date -->
              <div class="flex-[1]">
                @if (task.dueDate) {
                  <span
                    class="font-body-sm"
                    [class.text-error]="isOverdue(task.dueDate) && task.status !== 'completed'"
                    [class.text-on-surface]="!isOverdue(task.dueDate) || task.status === 'completed'"
                  >
                    @if (isOverdue(task.dueDate) && task.status !== 'completed') {
                      <span class="text-error font-medium">Overdue</span>
                    } @else {
                      {{ formatDate(task.dueDate) }}
                    }
                  </span>
                } @else {
                  <span class="font-body-sm text-on-surface-variant">—</span>
                }
              </div>
              <!-- Assignee -->
              <div class="flex-[1] flex items-center gap-xs min-w-0">
                <div class="w-6 h-6 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center text-xs font-medium shrink-0">
                  {{ getAssigneeName(task).charAt(0).toUpperCase() }}
                </div>
                <span class="font-body-sm text-on-surface truncate">{{ getAssigneeName(task) }}</span>
              </div>
              <!-- Action buttons -->
              <div class="flex items-center gap-xs">
                <button
                  (click)="editTask(task, $event)"
                  class="p-sm rounded-lg text-on-surface-variant hover:bg-primary/10 hover:text-primary transition-colors"
                  title="Edit task"
                >
                  <span class="material-symbols-outlined text-[18px]">edit</span>
                </button>
                <button
                  (click)="deleteTask(task.id, $event)"
                  class="p-sm rounded-lg text-on-surface-variant hover:bg-error/10 hover:text-error transition-colors"
                  title="Delete task"
                >
                  <span class="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </div>
          }
        </div>
      }

      <!-- Task Form Modal -->
      @if (showTaskForm) {
        <app-task-form
          [task]="editingTask"
          (save)="onTaskSaved($event)"
          (cancel)="onTaskFormCancel()"
        />
      }
    </div>
  `,
})
export class TaskListViewComponent implements OnInit {
  taskService = inject(TaskService);
  taskDetailService = inject(TaskDetailService);
  private authService = inject(AuthService);
  private projectService = inject(ProjectService);

  tasks: Task[] = [];
  projects: Project[] = [];
  selectedStatus = 'all';
  searchQuery = '';
  loading = true;
  showTaskForm = false;
  editingTask: Task | null = null;
  myTasksOnly = false;
  selectedProjectId = '';
  currentUserId = '';
  currentUserName = '';

  readonly statusChips = [
    { value: 'all', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'review', label: 'Review' },
    { value: 'completed', label: 'Completed' },
  ];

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

  loadTasks(): void {
    this.loading = true;
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading tasks:', err);
        this.loading = false;
      },
    });
  }

  loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (projects) => (this.projects = projects),
      error: (err) => console.error('Error loading projects:', err),
    });
  }

  get filteredTasks(): Task[] {
    let result = this.tasks;
    if (this.selectedStatus !== 'all') {
      result = result.filter((t) => t.status === this.selectedStatus);
    }
    if (this.myTasksOnly) {
      result = result.filter(
        (t) => t.createdBy === this.currentUserId || t.assignedTo === this.currentUserName
      );
    }
    if (this.selectedProjectId) {
      result = result.filter((t) => t.projectId === this.selectedProjectId);
    }
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter((t) => t.title.toLowerCase().includes(q));
    }
    return result;
  }

  filterByStatus(status: string): void {
    this.selectedStatus = status;
  }

  filterByProject(projectId: string): void {
    this.selectedProjectId = projectId;
  }

  openTaskDetail(id: string): void {
    this.taskDetailService.openTask(id);
  }

  deleteTask(id: string, event: Event): void {
    event.stopPropagation();
    if (confirm('Delete this task?')) {
      this.taskService.deleteTask(id).subscribe({
        next: () => {
          this.tasks = this.tasks.filter((t) => t.id !== id);
        },
        error: (err) => {
          console.error('Error deleting task:', err);
          alert(err.error?.message || 'Could not delete task. You may only delete tasks you created.');
        },
      });
    }
  }

  openNewTaskForm(): void {
    this.editingTask = null;
    this.showTaskForm = true;
  }

  editTask(task: Task, event: Event): void {
    event.stopPropagation();
    this.editingTask = task;
    this.showTaskForm = true;
  }

  onTaskSaved(data: CreateTaskDto | UpdateTaskDto): void {
    if (this.editingTask) {
      this.taskService.updateTask(this.editingTask.id, data).subscribe({
        next: () => {
          this.showTaskForm = false;
          this.editingTask = null;
          this.loadTasks();
        },
        error: (err) => console.error('Error updating task:', err),
      });
    } else {
      this.taskService.createTask(data as CreateTaskDto).subscribe({
        next: () => {
          this.showTaskForm = false;
          this.loadTasks();
        },
        error: (err) => console.error('Error creating task:', err),
      });
    }
  }

  onTaskFormCancel(): void {
    this.showTaskForm = false;
    this.editingTask = null;
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'Pending',
      in_progress: 'In Progress',
      review: 'Review',
      completed: 'Completed',
    };
    return labels[status] || status;
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      pending: 'bg-[#f1f5f9] text-[#475569]',
      in_progress: 'bg-[#dbeafe] text-[#1d4ed8]',
      review: 'bg-[#f3e8ff] text-[#7c3aed]',
      completed: 'bg-[#dcfce7] text-[#16a34a]',
    };
    return classes[status] || '';
  }

  getPriorityColor(priority: string): string {
    const colors: Record<string, string> = {
      high: 'text-[#dc2626]',
      medium: 'text-[#f59e0b]',
      low: 'text-[#16a34a]',
    };
    return colors[priority] || '';
  }

  getPriorityLabel(priority: string): string {
    const labels: Record<string, string> = {
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    };
    return labels[priority] || priority;
  }

  isOverdue(dueDate?: string): boolean {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(dueDate) < today;
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${months[date.getMonth()]} ${String(date.getDate()).padStart(2, '0')}`;
  }

  getAssigneeName(task: Task): string {
    return task.assignedTo || 'Unassigned';
  }
}
