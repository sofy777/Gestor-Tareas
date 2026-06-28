import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Task, TaskStatus } from '../../models/task.model';
import { KanbanCardComponent } from './kanban-card.component';

@Component({
  selector: 'app-kanban-column',
  standalone: true,
  imports: [KanbanCardComponent],
  template: `
    <div
      class="bg-surface-container-low rounded-xl p-md min-w-[260px] flex-shrink-0 flex flex-col"
      (dragover)="onDragOver($event)"
      (drop)="onDrop($event)"
    >
      <!-- Header -->
      <div class="flex items-center justify-between mb-md">
        <h3 class="font-label-md text-on-surface">{{ title }}</h3>
        <span class="bg-surface-container-highest text-on-surface-variant rounded-full px-sm py-xs font-label-sm min-w-[22px] text-center">
          {{ tasks.length }}
        </span>
      </div>

      <!-- Task list -->
      <div class="flex flex-col gap-sm max-h-[calc(100vh-260px)] overflow-y-auto min-h-[100px]">
        @for (task of tasks; track task.id) {
          <app-kanban-card
            [task]="task"
            (taskClick)="onTaskClick($event)"
          />
        }
      </div>
    </div>
  `,
})
export class KanbanColumnComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) status!: TaskStatus;
  @Input() tasks: Task[] = [];
  @Output() taskDropped = new EventEmitter<{ taskId: string; newStatus: TaskStatus }>();
  @Output() taskClick = new EventEmitter<string>();

  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  onDrop(event: DragEvent) {
    const taskId = event.dataTransfer?.getData('text/plain');
    if (taskId) {
      this.taskDropped.emit({ taskId, newStatus: this.status });
    }
  }

  onTaskClick(taskId: string) {
    this.taskClick.emit(taskId);
  }
}
