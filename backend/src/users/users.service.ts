import { Injectable } from '@nestjs/common';
import { join } from 'path';
import { JsonDbService } from '../json-db/json-db.service';
import { User } from './user.interface';

@Injectable()
export class UsersService {
  private readonly filePath = join(process.cwd(), 'data', 'users.json');

  constructor(private readonly jsonDb: JsonDbService) {}

  findAll(): User[] {
    return this.jsonDb.findAll<User>(this.filePath);
  }

  findById(id: string): User | undefined {
    const result = this.jsonDb.findById<User>(this.filePath, id);
    return result ?? undefined;
  }

  findByProvider(provider: string, providerId: string): User | undefined {
    const users = this.jsonDb.findAll<User>(this.filePath);
    return users.find(
      (u) => u.provider === provider && u.providerId === providerId,
    );
  }

  findByEmail(email: string): User | undefined {
    const users = this.jsonDb.findAll<User>(this.filePath);
    return users.find((u) => u.email === email);
  }

  update(id: string, data: Partial<User>): User | undefined {
    return this.jsonDb.update<User>(this.filePath, id, data) ?? undefined;
  }

  createOrUpdate(profile: {
    provider: string;
    providerId: string;
    email: string;
    name: string;
    avatarUrl?: string;
    password?: string;
  }): User {
    const existing = this.findByProvider(profile.provider, profile.providerId);

    if (existing) {
      return this.jsonDb.update<User>(this.filePath, existing.id, {
        name: profile.name,
        email: profile.email,
        avatarUrl: profile.avatarUrl,
      })!;
    }

    return this.jsonDb.create<User>(this.filePath, profile as any);
  }
}
