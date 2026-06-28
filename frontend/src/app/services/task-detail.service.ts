import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TaskDetailService {
  private taskIdSubject = new BehaviorSubject<string | null>(null);
  selectedTaskId$: Observable<string | null> = this.taskIdSubject.asObservable();

  openTask(taskId: string): void {
    this.taskIdSubject.next(taskId);
  }

  closeTask(): void {
    this.taskIdSubject.next(null);
  }

  get currentTaskId(): string | null {
    return this.taskIdSubject.value;
  }
}
