import { Injectable } from '@nestjs/common';
import { join } from 'path';
import { JsonDbService } from '../json-db/json-db.service';
import { Comment } from './comment.interface';

@Injectable()
export class CommentsService {
  private readonly filePath = join(process.cwd(), 'data', 'comments.json');

  constructor(private readonly jsonDb: JsonDbService) {}

  findByTask(taskId: string): Comment[] {
    const comments = this.jsonDb.findAll<Comment>(this.filePath);
    return comments.filter((c) => c.taskId === taskId);
  }

  create(
    taskId: string,
    userId: string,
    userName: string,
    content: string,
  ): Comment {
    return this.jsonDb.create<Comment>(this.filePath, {
      taskId,
      userId,
      userName,
      content,
    } as any);
  }

  delete(id: string): boolean {
    return this.jsonDb.delete(this.filePath, id);
  }
}
