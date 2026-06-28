import { Test, TestingModule } from '@nestjs/testing';
import { JsonDbService } from './json-db.service';
import { existsSync, unlinkSync, writeFileSync, mkdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

interface TestItem {
  id: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

describe('JsonDbService', () => {
  let service: JsonDbService;
  let testPath: string;

  beforeAll(() => {
    const dir = join(process.cwd(), 'data');
    try { mkdirSync(dir, { recursive: true }); } catch {}
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [JsonDbService],
    }).compile();

    service = module.get<JsonDbService>(JsonDbService);
    testPath = join(process.cwd(), 'data', `test-${uuidv4()}.json`);
  });

  afterEach(() => {
    try { unlinkSync(testPath); } catch {}
  });

  describe('findAll', () => {
    it('returns empty array for non-existent file', () => {
      const result = service.findAll<TestItem>(testPath);
      expect(result).toEqual([]);
      expect(existsSync(testPath)).toBe(true);
    });

    it('returns empty array for empty JSON array file', () => {
      writeFileSync(testPath, '[]', 'utf-8');
      const result = service.findAll<TestItem>(testPath);
      expect(result).toEqual([]);
    });

    it('returns empty array for corrupted JSON', () => {
      writeFileSync(testPath, '{broken', 'utf-8');
      const result = service.findAll<TestItem>(testPath);
      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('returns item by id', () => {
      writeFileSync(testPath, JSON.stringify([{ id: '1', name: 'test' }]), 'utf-8');
      const result = service.findById<TestItem>(testPath, '1');
      expect(result?.name).toBe('test');
    });

    it('returns null for missing id', () => {
      writeFileSync(testPath, '[{"id":"1","name":"test"}]', 'utf-8');
      const result = service.findById<TestItem>(testPath, '999');
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('creates item with generated id, createdAt, updatedAt', () => {
      const item = service.create<TestItem>(testPath, { name: 'new' } as any);
      expect(item.id).toBeDefined();
      expect(item.name).toBe('new');
      expect(item.createdAt).toBeDefined();
      expect(item.updatedAt).toBe(item.createdAt);

      const stored = service.findAll<TestItem>(testPath);
      expect(stored).toHaveLength(1);
      expect(stored[0].name).toBe('new');
    });

    it('preserves existing id if provided', () => {
      const item = service.create<TestItem>(testPath, { id: 'predefined', name: 'x' } as any);
      expect(item.id).toBe('predefined');
    });
  });

  describe('update', () => {
    it('updates existing item fields', () => {
      writeFileSync(testPath, JSON.stringify([{ id: '1', name: 'old', createdAt: 'x', updatedAt: 'x' }]), 'utf-8');
      const updated = service.update<TestItem>(testPath, '1', { name: 'new' });
      expect(updated?.name).toBe('new');
      expect(updated?.id).toBe('1');
      expect(updated?.updatedAt).not.toBe('x');
    });

    it('returns null for missing item', () => {
      const result = service.update<TestItem>(testPath, 'missing', { name: 'x' });
      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('removes item and returns true', () => {
      writeFileSync(testPath, JSON.stringify([{ id: '1', name: 'x' }]), 'utf-8');
      const result = service.delete<TestItem>(testPath, '1');
      expect(result).toBe(true);
      expect(service.findAll<TestItem>(testPath)).toHaveLength(0);
    });

    it('returns false for missing item', () => {
      writeFileSync(testPath, '[{"id":"1","name":"x"}]', 'utf-8');
      const result = service.delete<TestItem>(testPath, '999');
      expect(result).toBe(false);
    });

    it('handles empty file', () => {
      const result = service.delete<TestItem>(testPath, '1');
      expect(result).toBe(false);
    });
  });
});
