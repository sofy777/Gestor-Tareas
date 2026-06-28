import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DashboardData {
  totalTasks: number;
  inProgress: number;
  review: number;
  completed: number;
  overdue: number;
  priorityTasks: any[];
  recentActivity: { action: string; taskTitle: string; timestamp: string }[];
  weeklyCompletion: number[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private apiUrl = 'http://localhost:3000/api';
  private http = inject(HttpClient);

  getDashboard(): Observable<DashboardData> {
    return this.http.get<DashboardData>(`${this.apiUrl}/stats/dashboard`);
  }
}
