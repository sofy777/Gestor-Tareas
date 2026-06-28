import { Injectable, ForbiddenException } from '@nestjs/common';
import { join } from 'path';
import { JsonDbService } from '../json-db/json-db.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './task.interface';

@Injectable()
export class TasksService {
  private readonly filePath = join(process.cwd(), 'data', 'tasks.json');

  constructor(private readonly jsonDb: JsonDbService) {}

  findAll(
    filters?: { status?: string; assignedTo?: string; createdBy?: string; projectId?: string },
  ): Task[] {
    let tasks = this.jsonDb.findAll<Task>(this.filePath);

    if (filters) {
      if (filters.status) {
        tasks = tasks.filter((t) => t.status === filters.status);
      }
      if (filters.assignedTo) {
        tasks = tasks.filter((t) => t.assignedTo === filters.assignedTo);
      }
      if (filters.createdBy) {
        tasks = tasks.filter((t) => t.createdBy === filters.createdBy);
      }
      if (filters.projectId) {
        tasks = tasks.filter((t) => t.projectId === filters.projectId);
      }
    }

    return tasks;
  }

  findById(id: string): Task | null {
    return this.jsonDb.findById<Task>(this.filePath, id);
  }

  create(dto: CreateTaskDto, userId: string): Task {
    return this.jsonDb.create<Task>(this.filePath, {
      ...dto,
      createdBy: userId,
      status: dto.status || 'pending',
      priority: dto.priority || 'medium',
      subtasks: [],
      description: dto.description ?? '',
    } as any);
  }

  update(id: string, dto: UpdateTaskDto): Task | null {
    return this.jsonDb.update<Task>(
      this.filePath,
      id,
      dto as Partial<Task>,
    );
  }

  delete(id: string, userId: string): boolean {
    const task = this.findById(id);
    if (!task) {
      return false;
    }
    if (task.createdBy !== userId) {
      throw new ForbiddenException('Only the creator can delete this task');
    }
    return this.jsonDb.delete(this.filePath, id);
  }
}
