import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { TaskDetailService } from '../../services/task-detail.service';
import { TaskService } from '../../services/task.service';
import { ProjectService } from '../../services/project.service';
import { Task, UpdateTaskDto, Comment } from '../../models/task.model';
import { Project } from '../../models/project.model';

@Component({
  selector: 'app-task-detail-panel',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    @if (task && isPanelOpen !== null) {
      <!-- Overlay backdrop -->
      <div
        class="fixed inset-0 bg-black/20 z-30 transition-opacity duration-300 ease-out"
        [class.opacity-100]="isPanelOpen"
        [class.opacity-0]="!isPanelOpen"
        (click)="close()"
      ></div>

      <!-- Slide-out panel -->
      <div
        class="fixed right-0 top-0 w-[480px] h-full bg-surface z-40 shadow-level-2 overflow-y-auto transition-transform duration-300 ease-out translate-x-full"
        [class.translate-x-0]="isPanelOpen"
      >
        <!-- Header -->
        <div class="flex justify-end items-center px-lg pt-lg pb-sm">
          <button
            (click)="close()"
            class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors"
            title="Close"
          >
            <span class="material-symbols-outlined text-on-surface-variant text-xl">close</span>
          </button>
        </div>

        <!-- Content area -->
        <div class="px-xl pb-xl">
          <!-- Status badge + Title -->
          <span
            class="inline-block px-3 py-0.5 rounded-full text-xs font-medium whitespace-nowrap"
            [class]="statusBadgeClass"
          >
            {{ statusLabel }}
          </span>
          <h2 class="font-headline-sm text-on-surface mt-3">{{ task.title }}</h2>

          <!-- Metadata fields (stacked with labels) -->
          <div class="flex flex-col gap-2 mt-4">
            <div class="flex items-center gap-2 px-2 py-1.5 bg-surface-container-low rounded-lg">
              <span class="material-symbols-outlined text-[16px] text-on-surface-variant">person</span>
              <span class="font-label-sm text-on-surface-variant min-w-[88px]">Assigned to</span>
              <span class="font-body-sm text-on-surface">{{ task.assignedTo || 'Unassigned' }}</span>
            </div>
            <div class="flex items-center gap-2 px-2 py-1.5 bg-surface-container-low rounded-lg">
              <span class="material-symbols-outlined text-[16px] text-on-surface-variant">calendar_today</span>
              <span class="font-label-sm text-on-surface-variant min-w-[88px]">Due date</span>
              <span
                class="font-body-sm"
                [class.text-on-surface]="task.dueDate"
                [class.text-on-surface-variant]="!task.dueDate"
                [class.italic]="!task.dueDate"
              >{{ task.dueDate ? (task.dueDate | date:'mediumDate') : 'Not set' }}</span>
            </div>
            <div class="flex items-center gap-2 px-2 py-1.5 bg-surface-container-low rounded-lg">
              <span class="material-symbols-outlined text-[16px]" [class]="priorityIconClass">flag</span>
              <span class="font-label-sm text-on-surface-variant min-w-[88px]">Priority</span>
              <span
                class="font-body-sm"
                [class.text-on-surface]="!!priorityLabel"
                [class.text-on-surface-variant]="!priorityLabel"
                [class.italic]="!priorityLabel"
              >{{ priorityLabel || 'Not set' }}</span>
            </div>
            <div class="flex items-center gap-2 px-2 py-1.5 bg-surface-container-low rounded-lg">
              <span class="material-symbols-outlined text-[16px] text-on-surface-variant">folder</span>
              <span class="font-label-sm text-on-surface-variant min-w-[88px]">Project</span>
              <span
                class="font-body-sm"
                [class.text-on-surface]="!!task.projectId"
                [class.text-on-surface-variant]="!task.projectId"
                [class.italic]="!task.projectId"
              >{{ getProjectName(task.projectId) }}</span>
            </div>
          </div>

          <!-- Description section -->
          <div class="mt-6">
            <div class="flex items-center gap-1.5 mb-2">
              <span class="material-symbols-outlined text-[16px] text-on-surface-variant">description</span>
              <span class="font-label-sm text-on-surface-variant">Description</span>
            </div>
            @if (task.description) {
              <p class="font-body-md text-on-surface">{{ task.description }}</p>
            } @else {
              <p class="font-body-md text-on-surface-variant italic">No description</p>
            }
          </div>

          <!-- Subtasks section -->
          @if (task.subtasks.length > 0) {
            <div class="mt-6">
              <div class="font-label-sm text-on-surface-variant mb-2">
                Subtasks ({{ task.subtasks.length }})
              </div>
              <div class="space-y-1">
                @for (subtask of task.subtasks; track subtask.id) {
                  <div
                    class="flex items-center gap-2 py-1.5 px-1 rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors"
                    (click)="toggleSubtask(subtask.id)"
                  >
                    <span
                      class="material-symbols-outlined text-[20px]"
                      [class.text-primary]="subtask.completed"
                      [class.text-on-surface-variant]="!subtask.completed"
                    >
                      {{ subtask.completed ? 'check_circle' : 'radio_button_unchecked' }}
                    </span>
                    <span
                      class="font-body-md"
                      [class.line-through]="subtask.completed"
                      [class.text-on-surface-variant]="subtask.completed"
                    >
                      {{ subtask.title }}
                    </span>
                  </div>
                }
              </div>
            </div>
          }

          <!-- Comments section -->
          <div class="mt-6">
            <div class="font-label-sm text-on-surface-variant mb-3">Comments</div>

            @for (comment of comments; track comment.id) {
              <div class="flex gap-3 mb-4">
                <div
                  class="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center text-sm font-medium shrink-0"
                >
                  {{ comment.userName.charAt(0).toUpperCase() }}
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="font-label-sm text-on-surface">{{ comment.userName }}</span>
                    <span class="font-body-xs text-on-surface-variant">{{ formatDate(comment.createdAt) }}</span>
                  </div>
                  <p class="font-body-md text-on-surface mt-0.5">{{ comment.content }}</p>
                </div>
              </div>
            } @empty {
              <p class="font-body-md text-on-surface-variant italic mb-3">No comments yet</p>
            }

            <!-- New comment input -->
            <div class="flex items-center gap-2 mt-4 pt-3 border-t border-border-outline-variant">
              <input
                #commentInput
                [(ngModel)]="newComment"
                placeholder="Add a comment..."
                (keyup.enter)="addComment()"
                class="flex-1 bg-surface-container-low rounded-lg px-3 py-2 font-body-md text-on-surface placeholder:text-on-surface-variant outline-none border border-outline-variant focus:border-primary transition-colors"
              />
              <button
                (click)="addComment()"
                [disabled]="!newComment.trim()"
                class="w-9 h-9 flex items-center justify-center rounded-full bg-primary text-on-primary hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span class="material-symbols-outlined text-[18px]">send</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class TaskDetailPanelComponent implements OnInit, OnDestroy {
  private taskDetailService = inject(TaskDetailService);
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private subscription = new Subscription();

  task: Task | null = null;
  comments: Comment[] = [];
  newComment = '';
  isPanelOpen: boolean | null = null;
  private projectMap = new Map<string, string>();
  private closeTimeout: ReturnType<typeof setTimeout> | null = null;

  private readonly statusClassMap: Record<string, string> = {
    pending: 'bg-slate-100 text-slate-700',
    in_progress: 'bg-blue-100 text-blue-700',
    review: 'bg-purple-100 text-purple-700',
    completed: 'bg-green-100 text-green-700',
  };

  private readonly statusLabelMap: Record<string, string> = {
    pending: 'Pending',
    in_progress: 'In Progress',
    review: 'Review',
    completed: 'Completed',
  };

  private readonly priorityLabelMap: Record<string, string> = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
  };

  private readonly priorityClassMap: Record<string, string> = {
    low: 'text-green-600',
    medium: 'text-yellow-600',
    high: 'text-red-600',
  };

  ngOnInit(): void {
    this.loadProjects();
    const sub = this.taskDetailService.selectedTaskId$.subscribe((taskId) => {
      if (this.closeTimeout) {
        clearTimeout(this.closeTimeout);
        this.closeTimeout = null;
      }

      if (taskId) {
        this.loadTask(taskId);
        this.loadComments(taskId);
      } else {
        this.isPanelOpen = false;
        this.closeTimeout = setTimeout(() => {
          this.task = null;
          this.comments = [];
        }, 300);
      }
    });
    this.subscription.add(sub);
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
    if (this.closeTimeout) {
      clearTimeout(this.closeTimeout);
    }
  }

  get statusBadgeClass(): string {
    return this.statusClassMap[this.task?.status ?? ''] ?? '';
  }

  get statusLabel(): string {
    return this.statusLabelMap[this.task?.status ?? ''] ?? '';
  }

  get priorityLabel(): string {
    return this.priorityLabelMap[this.task?.priority ?? ''] ?? '';
  }

  get priorityIconClass(): string {
    return this.priorityClassMap[this.task?.priority ?? ''] ?? '';
  }

  private loadTask(id: string): void {
    this.taskService.getTask(id).subscribe({
      next: (task) => {
        this.task = task;
        // Trigger slide-in after data is available
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            this.isPanelOpen = true;
          });
        });
      },
      error: (err) => {
        console.error('Failed to load task', err);
      },
    });
  }

  private loadComments(taskId: string): void {
    this.taskService.getComments(taskId).subscribe({
      next: (comments) => {
        this.comments = comments;
      },
      error: (err) => {
        console.error('Failed to load comments', err);
      },
    });
  }

  toggleSubtask(subtaskId: string): void {
    if (!this.task) return;
    const updatedSubtasks = this.task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    // Optimistic update
    const previousTask = this.task;
    this.task = { ...this.task, subtasks: updatedSubtasks };
    // Persist to backend
    const dto: UpdateTaskDto = { subtasks: updatedSubtasks };
    this.taskService.updateTask(previousTask.id, dto).subscribe({
      error: () => {
        console.error('Failed to update subtask');
        // Revert optimistic update
        this.task = previousTask;
      },
    });
  }

  addComment(): void {
    const content = this.newComment.trim();
    if (!content || !this.task) return;
    this.taskService.createComment(this.task.id, content).subscribe({
      next: () => {
        this.newComment = '';
        this.loadComments(this.task!.id);
      },
      error: (err) => {
        console.error('Failed to add comment', err);
      },
    });
  }

  close(): void {
    this.taskDetailService.closeTask();
  }

  private loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (projects) => {
        for (const p of projects) {
          this.projectMap.set(p.id, p.name);
        }
      },
      error: (err) => console.error('Error loading projects:', err),
    });
  }

  getProjectName(projectId?: string): string {
    if (!projectId) return 'No project';
    return this.projectMap.get(projectId) || 'Unknown project';
  }

  formatDate(date: string): string {
    if (!date) return '';
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}
