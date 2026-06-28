import { Component, Input, Output, EventEmitter } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-kanban-card',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div
      class="bg-surface rounded-lg p-sm shadow-level-1 border border-outline-variant cursor-grab active:cursor-grabbing draggable transition-shadow hover:shadow-level-2"
      [class.opacity-60]="task.status === 'completed'"
      draggable="true"
      (dragstart)="onDragStart($event)"
      (click)="taskClick.emit(task.id)"
    >
      <!-- Priority dot + completed icon -->
      <div class="flex items-center gap-xs mb-xs">
        <span
          class="w-2 h-2 rounded-full inline-block shrink-0"
          [class.bg-[#dc2626]]="task.priority === 'high'"
          [class.bg-[#f59e0b]]="task.priority === 'medium'"
          [class.bg-[#16a34a]]="task.priority === 'low'"
        ></span>
        @if (task.priority) {
          <span class="text-[11px] font-medium text-on-surface-variant">{{ getPriorityLabel(task.priority) }}</span>
        }
        @if (task.status === 'completed') {
          <span class="material-symbols-outlined text-[14px] text-[#16a34a] ml-auto">check_circle</span>
        }
      </div>

      <!-- Task title -->
      <p class="font-body-sm font-medium text-on-surface leading-snug">{{ task.title }}</p>

      <!-- Due date -->
      @if (task.dueDate) {
        <p class="font-label-sm text-on-surface-variant mt-xs">{{ task.dueDate | date:'MMM d' }}</p>
      }
    </div>
  `,
})
export class KanbanCardComponent {
  @Input({ required: true }) task!: Task;
  @Output() taskClick = new EventEmitter<string>();

  getPriorityLabel(priority: string): string {
    const labels: Record<string, string> = { high: 'High', medium: 'Med', low: 'Low' };
    return labels[priority] || '';
  }

  onDragStart(event: DragEvent) {
    event.dataTransfer?.setData('text/plain', this.task.id);
  }
}
