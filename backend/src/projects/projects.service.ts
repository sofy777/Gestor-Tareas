import { Injectable, ForbiddenException } from '@nestjs/common';
import { join } from 'path';
import { JsonDbService } from '../json-db/json-db.service';
import { Project } from './project.interface';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  private readonly filePath = join(process.cwd(), 'data', 'projects.json');

  constructor(private readonly jsonDb: JsonDbService) {}

  findAll(): Project[] {
    return this.jsonDb.findAll<Project>(this.filePath);
  }

  findById(id: string): Project | null {
    return this.jsonDb.findById<Project>(this.filePath, id);
  }

  create(dto: CreateProjectDto, userId: string): Project {
    return this.jsonDb.create<Project>(this.filePath, {
      ...dto,
      ownerId: userId,
      members: [userId],
    } as any);
  }

  update(id: string, dto: UpdateProjectDto, userId: string): Project | null {
    const project = this.findById(id);
    if (!project) return null;
    if (project.ownerId !== userId) {
      throw new ForbiddenException('Only the owner can update this project');
    }
    return this.jsonDb.update<Project>(this.filePath, id, dto as Partial<Project>);
  }

  delete(id: string, userId: string): boolean {
    const project = this.findById(id);
    if (!project) return false;
    if (project.ownerId !== userId) {
      throw new ForbiddenException('Only the owner can delete this project');
    }
    return this.jsonDb.delete(this.filePath, id);
  }
}
