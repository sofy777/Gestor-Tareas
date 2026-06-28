import { Injectable } from '@nestjs/common';
import { join } from 'path';
import { readFileSync, existsSync } from 'fs';
import { Task } from '../tasks/task.interface';
import { DashboardStats } from './stats.interface';

@Injectable()
export class StatsService {
  private readonly filePath = join(process.cwd(), 'data', 'tasks.json');

  getDashboard(userId: string, userName: string): DashboardStats {
    const tasks = this.readTasks();

    const userTasks = tasks.filter(
      (t) => t.createdBy === userId || t.assignedTo === userName,
    );

    const totalTasks = userTasks.length;
    const inProgress = userTasks.filter(
      (t) => t.status === 'in_progress',
    ).length;
    const review = userTasks.filter(
      (t) => t.status === 'review',
    ).length;
    const completed = userTasks.filter(
      (t) => t.status === 'completed',
    ).length;

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const overdue = userTasks.filter((t) => {
      if (t.status === 'completed') return false;
      if (!t.dueDate) return false;
      const dueDate = new Date(t.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate < now;
    }).length;

    const priorityTasks = userTasks
      .filter((t) => t.priority === 'high' && t.status !== 'completed')
      .slice(0, 5);

    const recentActivity = userTasks
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
      .slice(0, 10)
      .map((t) => ({
        action: 'Updated task',
        taskTitle: t.title,
        timestamp: t.updatedAt,
      }));

    const weeklyCompletion: number[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 6; i >= 0; i--) {
      const day = new Date(today);
      day.setDate(day.getDate() - i);
      const dayStr = day.toISOString().split('T')[0];

      const count = userTasks.filter((t) => {
        if (t.status !== 'completed') return false;
        if (!t.createdAt) return false;
        const createdDay = t.createdAt.split('T')[0];
        return createdDay === dayStr;
      }).length;

      weeklyCompletion.push(count);
    }

    return {
      totalTasks,
      inProgress,
      review,
      completed,
      overdue,
      priorityTasks,
      recentActivity,
      weeklyCompletion,
    };
  }

  private readTasks(): Task[] {
    if (!existsSync(this.filePath)) {
      return [];
    }
    const raw = readFileSync(this.filePath, 'utf-8');
    try {
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }
}
