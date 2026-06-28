import { Injectable } from '@nestjs/common';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class JsonDbService {
  private readFile<T>(filePath: string): T[] {
    if (!existsSync(filePath)) {
      writeFileSync(filePath, '[]', 'utf-8');
      return [];
    }
    const raw = readFileSync(filePath, 'utf-8');
    try {
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  private writeFile<T>(filePath: string, data: T[]): void {
    const json = JSON.stringify(data, null, 2);
    writeFileSync(filePath, json, 'utf-8');
  }

  findAll<T>(filePath: string): T[] {
    return this.readFile<T>(filePath);
  }

  findById<T extends { id: string }>(filePath: string, id: string): T | null {
    const items = this.readFile<T>(filePath);
    return items.find((item) => item.id === id) ?? null;
  }

  create<T>(filePath: string, item: T, options?: { id?: boolean }): T {
    const items = this.readFile<T>(filePath);

    const newItem: any = { ...item };

    if (options?.id !== false) {
      if (!newItem.id) {
        newItem.id = uuidv4();
      }
    }

    newItem.createdAt = new Date().toISOString();
    newItem.updatedAt = newItem.createdAt;

    items.push(newItem);
    this.writeFile(filePath, items);

    return newItem;
  }

  update<T extends { id: string }>(
    filePath: string,
    id: string,
    changes: Partial<T>,
  ): T | null {
    const items = this.readFile<T>(filePath);
    const index = items.findIndex((item) => item.id === id);

    if (index === -1) {
      return null;
    }

    const updatedItem = {
      ...items[index],
      ...changes,
      id, // prevent id from being overwritten
      updatedAt: new Date().toISOString(),
    };

    items[index] = updatedItem;
    this.writeFile(filePath, items);

    return updatedItem;
  }

  delete<T extends { id: string }>(filePath: string, id: string): boolean {
    const items = this.readFile<T>(filePath);
    const initialLength = items.length;
    const filtered = items.filter((item) => item.id !== id);

    if (filtered.length === initialLength) {
      return false;
    }

    this.writeFile(filePath, filtered);
    return true;
  }
}
