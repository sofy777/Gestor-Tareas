import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../services/project.service';
import { TaskService } from '../../services/task.service';
import { Project } from '../../models/project.model';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <div class="p-xl max-w-6xl mx-auto">
      <!-- Header -->
      <div class="flex items-center justify-between mb-xl">
        <h1 class="font-headline-xl text-on-surface">Projects</h1>
        <button
          (click)="openNewDialog()"
          class="flex items-center gap-sm bg-primary text-on-primary rounded-lg px-md py-sm font-label-md hover:brightness-110 transition-all"
        >
          <span class="material-symbols-outlined">add</span>
          New Project
        </button>
      </div>

      <!-- Loading skeleton -->
      @if (loading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
          @for (skeleton of [1,2,3,4,5,6]; track skeleton) {
            <div class="bg-surface rounded-xl p-md shadow-level-1 border border-outline-variant animate-pulse">
              <div class="w-10 h-10 rounded-lg bg-surface-container-high mb-md"></div>
              <div class="h-5 bg-surface-container-high rounded w-3/4 mb-sm"></div>
              <div class="h-4 bg-surface-container-high rounded w-full mb-xs"></div>
              <div class="h-4 bg-surface-container-high rounded w-2/3 mb-md"></div>
              <div class="flex items-center gap-md">
                <div class="h-4 bg-surface-container-high rounded w-20"></div>
                <div class="h-4 bg-surface-container-high rounded w-24"></div>
              </div>
            </div>
          }
        </div>
      }

      <!-- Error state -->
      @if (errorMessage()) {
        <div class="rounded-lg bg-surface-container-low border border-outline-variant p-xl text-center">
          <span class="material-symbols-outlined text-4xl text-error mb-sm block">error</span>
          <p class="font-body-md text-on-surface-variant mb-md">{{ errorMessage() }}</p>
          <button
            (click)="loadProjects()"
            class="bg-primary text-on-primary rounded-lg px-md py-sm font-label-md hover:brightness-110 transition-all"
          >
            Try Again
          </button>
        </div>
      }

      <!-- Empty state -->
      @if (!loading() && !errorMessage() && projects().length === 0) {
        <div class="flex flex-col items-center justify-center py-2xl text-center">
          <div class="w-16 h-16 rounded-full bg-primary-container flex items-center justify-center mb-md">
            <span class="material-symbols-outlined text-3xl text-on-primary-container">folder</span>
          </div>
          <h2 class="font-headline-sm text-on-surface mb-xs">No projects yet</h2>
          <p class="font-body-md text-on-surface-variant mb-lg">Create your first project to get started</p>
          <button
            (click)="openNewDialog()"
            class="flex items-center gap-sm bg-primary text-on-primary rounded-lg px-md py-sm font-label-md hover:brightness-110 transition-all"
          >
            <span class="material-symbols-outlined">add</span>
            Create your first project
          </button>
        </div>
      }

      <!-- Project grid -->
      @if (!loading() && !errorMessage() && projects().length > 0) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
          @for (project of projects(); track project.id) {
            <div class="bg-surface rounded-xl p-md shadow-level-1 border border-outline-variant relative group">
              <!-- Edit/Delete buttons on hover -->
              <div class="absolute top-2 right-2 flex items-center gap-xs opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  (click)="openEditDialog(project)"
                  class="p-1.5 rounded-lg bg-surface-container-high text-on-surface-variant hover:bg-surface-container-higher transition-colors"
                  title="Edit project"
                >
                  <span class="material-symbols-outlined text-sm">edit</span>
                </button>
                <button
                  (click)="openDeleteConfirm(project)"
                  class="p-1.5 rounded-lg bg-surface-container-high text-error hover:bg-error-container transition-colors"
                  title="Delete project"
                >
                  <span class="material-symbols-outlined text-sm">delete</span>
                </button>
              </div>

              <!-- Folder icon -->
              <div class="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center mb-md">
                <span class="material-symbols-outlined text-primary text-xl">folder</span>
              </div>

              <!-- Project name -->
              <h3 class="font-headline-sm text-on-surface mb-xs">{{ project.name }}</h3>

              <!-- Description (2-line clamp) -->
              @if (project.description) {
                <p class="font-body-sm text-on-surface-variant line-clamp-2 mb-md">{{ project.description }}</p>
              } @else {
                <p class="font-body-sm text-on-surface-variant italic mb-md">No description</p>
              }

              <!-- Members -->
              <div class="flex items-center gap-xs mb-sm">
                <span class="material-symbols-outlined text-sm text-on-surface-variant">people</span>
                <span class="font-body-sm text-on-surface-variant flex flex-wrap gap-1">
                  @if (project.members.length === 0) {
                    <span class="italic">No members</span>
                  } @else {
                    @for (memberId of project.members; track memberId; let last = $last) {
                      <span>{{ getUserName(memberId) }}{{ last ? '' : ',' }}</span>
                    }
                  }
                </span>
              </div>
              <!-- Bottom info -->
              <div class="flex justify-end pt-sm border-t border-outline-variant">
                <span class="font-body-sm text-on-surface-variant">{{ project.createdAt | date:'mediumDate' }}</span>
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- New/Edit Project Modal -->
    @if (showDialog()) {
      <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50" (click)="closeDialog()">
        <div class="bg-surface rounded-xl p-xl shadow-level-2 max-w-md w-full mx-md" (click)="$event.stopPropagation()">
          <h2 class="font-headline-sm text-on-surface mb-lg">{{ editingProject() ? 'Edit Project' : 'New Project' }}</h2>

          <div class="flex flex-col gap-md">
            <!-- Project name -->
            <div class="flex flex-col gap-xs">
              <label class="font-label-md text-on-surface-variant">Project Name</label>
              <input
                [(ngModel)]="dialogName"
                placeholder="Enter project name"
                class="px-md py-sm rounded-lg border border-outline-variant bg-surface-container-low text-on-surface font-body-md focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <!-- Description -->
            <div class="flex flex-col gap-xs">
              <label class="font-label-md text-on-surface-variant">Description (optional)</label>
              <textarea
                [(ngModel)]="dialogDescription"
                placeholder="Enter project description"
                rows="3"
                class="px-md py-sm rounded-lg border border-outline-variant bg-surface-container-low text-on-surface font-body-md focus:outline-none focus:border-primary transition-colors resize-none"
              ></textarea>
            </div>

            <!-- Members (edit mode only) -->
            @if (editingProject()) {
              <div class="flex flex-col gap-xs">
                <label class="font-label-md text-on-surface-variant">Members</label>
                <div class="flex flex-wrap gap-xs mb-xs">
                  @for (memberId of dialogMembers; track memberId) {
                    <div class="flex items-center gap-xs bg-primary-container text-on-primary-container rounded-full px-sm py-xs font-body-sm">
                      {{ getUserName(memberId) }}
                      <button
                        (click)="removeMember(memberId)"
                        class="w-4 h-4 rounded-full hover:bg-on-primary-container/20 flex items-center justify-center"
                      >
                        <span class="material-symbols-outlined text-xs">close</span>
                      </button>
                    </div>
                  }
                </div>
                @if (availableUsers().length > 0) {
                  <div class="flex gap-xs">
                    <select
                      #memberSelect
                      class="flex-1 px-md py-sm rounded-lg border border-outline-variant bg-surface-container-low text-on-surface font-body-sm focus:outline-none focus:border-primary transition-colors"
                    >
                      <option value="">Add a member...</option>
                      @for (u of availableUsers(); track u.id) {
                        <option [value]="u.id">{{ u.name }}</option>
                      }
                    </select>
                    <button
                      (click)="addMember(memberSelect)"
                      class="px-sm py-sm rounded-lg bg-primary-container text-on-primary-container font-label-sm hover:brightness-110 transition-all"
                    >
                      Add
                    </button>
                  </div>
                }
              </div>
            }

            <!-- Error -->
            @if (dialogError()) {
              <div class="rounded-lg bg-surface-container-low border border-error text-error px-md py-sm font-body-sm">
                {{ dialogError() }}
              </div>
            }

            <!-- Actions -->
            <div class="flex items-center justify-end gap-sm pt-sm">
              <button
                (click)="closeDialog()"
                class="px-md py-sm rounded-lg border border-outline-variant text-on-surface font-label-md hover:bg-surface-container-low transition-colors"
              >
                Cancel
              </button>
              <button
                (click)="saveProject()"
                [disabled]="!dialogName.trim() || dialogSubmitting()"
                class="px-md py-sm rounded-lg bg-primary text-on-primary font-label-md hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                @if (dialogSubmitting()) {
                  Saving...
                } @else {
                  {{ editingProject() ? 'Save Changes' : 'Create' }}
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    }

    <!-- Delete Confirmation Modal -->
    @if (showDeleteConfirm()) {
      <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50" (click)="closeDeleteConfirm()">
        <div class="bg-surface rounded-xl p-xl shadow-level-2 max-w-sm w-full mx-md" (click)="$event.stopPropagation()">
          <div class="flex items-center gap-md mb-md">
            <div class="w-10 h-10 rounded-full bg-error-container flex items-center justify-center">
              <span class="material-symbols-outlined text-error">delete</span>
            </div>
            <div>
              <h2 class="font-headline-sm text-on-surface">Delete Project</h2>
              <p class="font-body-sm text-on-surface-variant">This action cannot be undone.</p>
            </div>
          </div>

          <p class="font-body-md text-on-surface mb-lg">
            Are you sure you want to delete <strong>{{ deletingProject()?.name }}</strong>?
          </p>

          @if (deleteError()) {
            <div class="rounded-lg bg-surface-container-low border border-error text-error px-md py-sm font-body-sm mb-md">
              {{ deleteError() }}
            </div>
          }

          <div class="flex items-center justify-end gap-sm">
            <button
              (click)="closeDeleteConfirm()"
              class="px-md py-sm rounded-lg border border-outline-variant text-on-surface font-label-md hover:bg-surface-container-low transition-colors"
            >
              Cancel
            </button>
            <button
              (click)="confirmDelete()"
              [disabled]="deleteSubmitting()"
              class="px-md py-sm rounded-lg bg-error text-on-error font-label-md hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              @if (deleteSubmitting()) {
                Deleting...
              } @else {
                Delete
              }
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ProjectListComponent implements OnInit {
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);

  projects = signal<Project[]>([]);
  loading = signal(true);
  errorMessage = signal('');

  // Dialog state
  showDialog = signal(false);
  editingProject = signal<Project | null>(null);
  dialogName = '';
  dialogDescription = '';
  dialogMembers: string[] = [];
  dialogError = signal('');
  dialogSubmitting = signal(false);

  // Users for member management
  users = signal<{ id: string; name: string }[]>([]);

  // Delete state
  showDeleteConfirm = signal(false);
  deletingProject = signal<Project | null>(null);
  deleteError = signal('');
  deleteSubmitting = signal(false);

  ngOnInit(): void {
    this.loadProjects();
    this.taskService.getUsers().subscribe({
      next: (users) => this.users.set(users),
      error: () => {},
    });
  }

  loadProjects(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.projectService.getProjects().subscribe({
      next: (data) => {
        this.projects.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to load projects. Please try again.');
      },
    });
  }

  openNewDialog(): void {
    this.editingProject.set(null);
    this.dialogName = '';
    this.dialogDescription = '';
    this.dialogError.set('');
    this.dialogSubmitting.set(false);
    this.showDialog.set(true);
  }

  openEditDialog(project: Project): void {
    this.editingProject.set(project);
    this.dialogName = project.name;
    this.dialogDescription = project.description || '';
    this.dialogMembers = [...project.members];
    this.dialogError.set('');
    this.dialogSubmitting.set(false);
    this.showDialog.set(true);
  }

  closeDialog(): void {
    this.showDialog.set(false);
    this.editingProject.set(null);
  }

  getUserName(userId: string): string {
    return this.users().find((u) => u.id === userId)?.name || userId.slice(0, 8);
  }

  availableUsers() {
    return this.users().filter((u) => !this.dialogMembers.includes(u.id));
  }

  addMember(select: HTMLSelectElement): void {
    const id = select.value;
    if (id && !this.dialogMembers.includes(id)) {
      this.dialogMembers = [...this.dialogMembers, id];
    }
    select.value = '';
  }

  removeMember(userId: string): void {
    this.dialogMembers = this.dialogMembers.filter((id) => id !== userId);
  }

  saveProject(): void {
    const name = this.dialogName.trim();
    if (!name) return;

    this.dialogSubmitting.set(true);
    this.dialogError.set('');

    const editProject = this.editingProject();

    if (editProject) {
      this.projectService.updateProject(editProject.id, { name, description: this.dialogDescription.trim() || undefined, members: this.dialogMembers }).subscribe({
        next: (updated) => {
          this.projects.update((list) => list.map((p) => (p.id === updated.id ? updated : p)));
          this.dialogSubmitting.set(false);
          this.closeDialog();
        },
        error: (err) => {
          this.dialogSubmitting.set(false);
          this.dialogError.set(err.error?.message || 'Failed to update project.');
        },
      });
    } else {
      this.projectService.createProject({ name, description: this.dialogDescription.trim() || undefined }).subscribe({
        next: (created) => {
          this.projects.update((list) => [...list, created]);
          this.dialogSubmitting.set(false);
          this.closeDialog();
        },
        error: (err) => {
          this.dialogSubmitting.set(false);
          this.dialogError.set(err.error?.message || 'Failed to create project.');
        },
      });
    }
  }

  openDeleteConfirm(project: Project): void {
    this.deletingProject.set(project);
    this.deleteError.set('');
    this.deleteSubmitting.set(false);
    this.showDeleteConfirm.set(true);
  }

  closeDeleteConfirm(): void {
    this.showDeleteConfirm.set(false);
    this.deletingProject.set(null);
  }

  confirmDelete(): void {
    const project = this.deletingProject();
    if (!project) return;

    this.deleteSubmitting.set(true);
    this.deleteError.set('');

    this.projectService.deleteProject(project.id).subscribe({
      next: () => {
        this.projects.update((list) => list.filter((p) => p.id !== project.id));
        this.deleteSubmitting.set(false);
        this.closeDeleteConfirm();
      },
      error: (err) => {
        this.deleteSubmitting.set(false);
        this.deleteError.set(err.error?.message || 'Failed to delete project.');
      },
    });
  }
}
