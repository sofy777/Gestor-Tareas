import { Component, OnInit, inject, signal } from '@angular/core';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { ProjectService } from '../../services/project.service';
import { TaskDetailService } from '../../services/task-detail.service';
import { Task, TaskStatus } from '../../models/task.model';
import { Project } from '../../models/project.model';
import { KanbanColumnComponent } from './kanban-column.component';

@Component({
  selector: 'app-kanban-board',
  standalone: true,
  imports: [KanbanColumnComponent],
  template: `
    <div class="p-xl">
      <!-- Filters bar -->
      <div class="flex flex-wrap items-center gap-md mb-lg">
        <!-- My tasks toggle -->
        <button
          (click)="toggleMyTasks()"
          class="flex items-center gap-xs px-md py-sm rounded-lg font-label-md transition-colors"
          [class.bg-primary-container]="myTasksOnly()"
          [class.text-on-primary-container]="myTasksOnly()"
          [class.bg-surface-container-low]="!myTasksOnly()"
          [class.text-on-surface-variant]="!myTasksOnly()"
          [class.border]="!myTasksOnly()"
          [class.border-outline-variant]="!myTasksOnly()"
        >
          <span class="material-symbols-outlined text-[18px]">person</span>
          My Tasks
        </button>

        <!-- Project filter -->
        <div class="relative">
          <select
            #projectSelect
            (change)="filterByProject(projectSelect.value)"
            class="appearance-none bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm pr-xl font-body-md text-on-surface outline-none focus:border-primary transition-colors min-w-[180px]"
          >
            <option value="">All Projects</option>
            @for (project of projects; track project.id) {
              <option [value]="project.id">{{ project.name }}</option>
            }
          </select>
          <span class="material-symbols-outlined absolute right-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px] pointer-events-none">expand_more</span>
        </div>

        @if (myTasksOnly() || selectedProjectId()) {
          <button
            (click)="clearFilters()"
            class="text-label-sm text-primary hover:underline"
          >
            Clear filters
          </button>
        }
      </div>

      <!-- Loading state -->
      @if (loading()) {
        <div class="flex gap-md">
          @for (col of columns; track col.status) {
            <div class="bg-surface-container-low rounded-xl p-md min-w-[260px] flex-shrink-0 animate-pulse">
              <div class="h-4 w-20 bg-surface-container-highest rounded mb-md"></div>
              @for (card of [1,2,3]; track card) {
                <div class="bg-surface rounded-lg p-sm mb-sm border border-outline-variant">
                  <div class="h-3 w-12 bg-surface-container-highest rounded mb-sm"></div>
                  <div class="h-4 w-3/4 bg-surface-container-highest rounded mb-xs"></div>
                  <div class="h-3 w-16 bg-surface-container-highest rounded"></div>
                </div>
              }
            </div>
          }
        </div>
      }

      <!-- Board columns -->
      @if (!loading()) {
        <div class="flex gap-md overflow-x-auto pb-md">
          @for (col of columns; track col.status) {
            <app-kanban-column
              [title]="col.title"
              [status]="col.status"
              [tasks]="getTasksByStatus(col.status)"
              (taskDropped)="onTaskDropped($event)"
              (taskClick)="openTaskDetail($event)"
            />
          }
        </div>
      }
    </div>
  `,
})
export class KanbanBoardComponent implements OnInit {
  private taskService = inject(TaskService);
  private authService = inject(AuthService);
  private projectService = inject(ProjectService);
  private taskDetailService = inject(TaskDetailService);

  tasks = signal<Task[]>([]);
  loading = signal(true);
  myTasksOnly = signal(false);
  selectedProjectId = signal('');
  projects: Project[] = [];
  currentUserId = '';
  currentUserName = '';

  readonly columns: { title: string; status: TaskStatus }[] = [
    { title: 'To Do', status: 'pending' },
    { title: 'In Progress', status: 'in_progress' },
    { title: 'Review', status: 'review' },
    { title: 'Done', status: 'completed' },
  ];

  ngOnInit() {
    this.authService.currentUser$.subscribe((user) => {
      if (user) {
        this.currentUserId = user.id;
        this.currentUserName = user.name || '';
      }
    });
    this.loadProjects();
    this.loadTasks();
  }

  getTasksByStatus(status: TaskStatus): Task[] {
    let filtered = this.tasks();
    if (this.myTasksOnly()) {
      filtered = filtered.filter(
        (t) => t.createdBy === this.currentUserId || t.assignedTo === this.currentUserName
      );
    }
    if (this.selectedProjectId()) {
      filtered = filtered.filter((t) => t.projectId === this.selectedProjectId());
    }
    return filtered.filter(t => t.status === status);
  }

  toggleMyTasks() {
    this.myTasksOnly.update((v) => !v);
  }

  filterByProject(projectId: string) {
    this.selectedProjectId.set(projectId);
  }

  clearFilters() {
    this.myTasksOnly.set(false);
    this.selectedProjectId.set('');
  }

  loadTasks() {
    this.loading.set(true);
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading tasks:', err);
        this.loading.set(false);
      },
    });
  }

  loadProjects() {
    this.projectService.getProjects().subscribe({
      next: (projects) => {
        this.projects = projects;
      },
      error: (err) => console.error('Error loading projects:', err),
    });
  }

  onTaskDropped(event: { taskId: string; newStatus: TaskStatus }) {
    this.tasks.update(current =>
      current.map(t =>
        t.id === event.taskId ? { ...t, status: event.newStatus } : t
      )
    );
    this.taskService.updateTask(event.taskId, { status: event.newStatus }).subscribe({
      error: () => {
        console.error('Error updating task status');
        this.loadTasks();
      },
    });
  }

  openTaskDetail(taskId: string) {
    this.taskDetailService.openTask(taskId);
  }
}
