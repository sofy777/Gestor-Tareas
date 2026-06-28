import { Task } from '../tasks/task.interface';

export interface RecentActivityItem {
  action: string;
  taskTitle: string;
  timestamp: string;
}

export interface DashboardStats {
  totalTasks: number;
  inProgress: number;
  review: number;
  completed: number;
  overdue: number;
  priorityTasks: Task[];
  recentActivity: RecentActivityItem[];
  weeklyCompletion: number[];
}
