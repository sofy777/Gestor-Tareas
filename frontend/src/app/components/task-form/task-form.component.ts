import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { ProjectService } from '../../services/project.service';
import { Task, TaskStatus, CreateTaskDto, UpdateTaskDto } from '../../models/task.model';
import { Project } from '../../models/project.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" (click)="onBackdropClick($event)">
      <div class="bg-surface rounded-xl shadow-level-2 w-full max-w-lg p-xl" (click)="$event.stopPropagation()">
        <div class="flex items-center justify-between mb-lg">
          <h2 class="font-headline-sm text-on-surface">{{ isEditMode ? 'Edit task' : 'New task' }}</h2>
          <button
            (click)="cancel.emit()"
            class="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors"
          >
            <span class="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-lg">
          <div>
            <label for="title" class="font-label-sm text-on-surface mb-xs block">Title *</label>
            <input
              id="title"
              type="text"
              formControlName="title"
              placeholder="Task title"
              class="w-full px-md py-sm bg-surface-container-low border border-outline-variant rounded-lg font-body-md text-on-surface placeholder:text-on-surface-variant/50 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all"
            />
            @if (taskForm.get('title')?.invalid && taskForm.get('title')?.touched) {
              <p class="font-label-sm text-error mt-xs">Title is required</p>
            }
          </div>

          <div>
            <label for="description" class="font-label-sm text-on-surface mb-xs block">Description</label>
            <textarea
              id="description"
              formControlName="description"
              rows="2"
              placeholder="Description (optional)"
              class="w-full px-md py-sm bg-surface-container-low border border-outline-variant rounded-lg font-body-md text-on-surface placeholder:text-on-surface-variant/50 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all resize-none"
            ></textarea>
          </div>

          <div class="grid grid-cols-2 gap-md">
            <div>
              <label for="priority" class="font-label-sm text-on-surface mb-xs block">Priority</label>
              <select
                id="priority"
                formControlName="priority"
                class="w-full px-md py-sm bg-surface-container-low border border-outline-variant rounded-lg font-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label for="dueDate" class="font-label-sm text-on-surface mb-xs block">Due date</label>
              <input
                id="dueDate"
                type="date"
                formControlName="dueDate"
                class="w-full px-md py-sm bg-surface-container-low border border-outline-variant rounded-lg font-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-md">
            <div>
              <label for="assignedTo" class="font-label-sm text-on-surface mb-xs block">Assign to</label>
              <select
                id="assignedTo"
                formControlName="assignedTo"
                class="w-full px-md py-sm bg-surface-container-low border border-outline-variant rounded-lg font-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all"
              >
                <option [ngValue]="null">Unassigned</option>
                @for (user of users; track user.id) {
                  <option [value]="user.name">{{ user.name }}</option>
                }
              </select>
            </div>
            @if (isEditMode) {
              <div>
                <label for="status" class="font-label-sm text-on-surface mb-xs block">Status</label>
                <select
                  id="status"
                  formControlName="status"
                  class="w-full px-md py-sm bg-surface-container-low border border-outline-variant rounded-lg font-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            }
          </div>

          <div>
            <label for="project" class="font-label-sm text-on-surface mb-xs block">Project</label>
            <select
              id="project"
              formControlName="projectId"
              class="w-full px-md py-sm bg-surface-container-low border border-outline-variant rounded-lg font-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all"
            >
              <option [ngValue]="null">No project</option>
              @for (project of projects; track project.id) {
                <option [value]="project.id">{{ project.name }}</option>
              }
            </select>
          </div>

          <div class="flex justify-end gap-md pt-sm">
            <button
              type="button"
              (click)="cancel.emit()"
              class="px-lg py-sm rounded-lg border border-outline-variant text-on-surface font-label-md hover:bg-surface-container-low transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="taskForm.invalid"
              class="btn-press px-lg py-sm rounded-lg bg-primary text-on-primary font-label-md hover:opacity-90 transition-[opacity,transform] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ isEditMode ? 'Save changes' : 'Create task' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class TaskFormComponent implements OnInit {
  @Input() task: Task | null = null;
  @Output() save = new EventEmitter<CreateTaskDto | UpdateTaskDto>();
  @Output() cancel = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);

  users: User[] = [];
  projects: Project[] = [];
  isEditMode = false;

  taskForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    assignedTo: [null],
    priority: ['medium'],
    dueDate: [''],
    status: ['pending'],
    projectId: [null],
  });

  ngOnInit(): void {
    this.isEditMode = !!this.task;
    if (this.task) {
      this.taskForm.patchValue({
        title: this.task.title,
        description: this.task.description,
        assignedTo: this.task.assignedTo || null,
        priority: this.task.priority || 'medium',
        dueDate: this.task.dueDate ? this.task.dueDate.split('T')[0] : '',
        status: this.task.status,
        projectId: this.task.projectId || null,
      });
    }
    this.loadUsers();
    this.loadProjects();
  }

  private loadUsers(): void {
    this.taskService.getUsers().subscribe({
      next: (users) => (this.users = users),
      error: (err) => console.error('Error loading users:', err),
    });
  }

  private loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (projects) => (this.projects = projects),
      error: (err) => console.error('Error loading projects:', err),
    });
  }

  onSubmit(): void {
    if (this.taskForm.invalid) return;
    this.save.emit(this.taskForm.value);
  }

  onBackdropClick(event: MouseEvent): void {
    this.cancel.emit();
  }
}
