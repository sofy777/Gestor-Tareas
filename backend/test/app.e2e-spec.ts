import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

function seedDataDir() {
  const dir = join(process.cwd(), 'data');
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'users.json'), JSON.stringify([
    { id: 'user-1', email: 'alice@test.com', name: 'Alice', provider: 'local', providerId: 'alice@test.com', password: 'ef92b778bafe771e89245b89ecbc6b6c91f0bcb4e0a0d3e2f2a7a5e2d7b5f8c3', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 'user-2', email: 'bob@test.com', name: 'Bob', provider: 'local', providerId: 'bob@test.com', password: 'ef92b778bafe771e89245b89ecbc6b6c91f0bcb4e0a0d3e2f2a7a5e2d7b5f8c3', createdAt: '2026-01-01T00:00:00.000Z' },
  ]));
  writeFileSync(join(dir, 'tasks.json'), '[]');
  writeFileSync(join(dir, 'projects.json'), '[]');
  writeFileSync(join(dir, 'comments.json'), '[]');
}

describe('API E2E Tests', () => {
  let app: INestApplication;
  let jwtToken: string;
  let userId: string;

  beforeAll(async () => {
    seedDataDir();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // ── Auth ──────────────────────────────────────────────

  describe('Auth', () => {
    it('POST /api/auth/register - registers new user', () => {
      return request(app.getHttpServer())
        .post('/api/auth/register')
        .send({ name: 'Charlie', email: 'charlie@test.com', password: 'secret123' })
        .expect(201)
        .expect(res => {
          expect(res.body.access_token).toBeDefined();
          jwtToken = res.body.access_token;
        });
    });

    it('POST /api/auth/register - rejects duplicate email', () => {
      return request(app.getHttpServer())
        .post('/api/auth/register')
        .send({ name: 'Charlie2', email: 'charlie@test.com', password: 'secret123' })
        .expect(400);
    });

    it('POST /api/auth/login - logs in with valid credentials', () => {
      return request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'charlie@test.com', password: 'secret123' })
        .expect(201)
        .expect(res => {
          expect(res.body.access_token).toBeDefined();
        });
    });

    it('POST /api/auth/login - rejects wrong password', () => {
      return request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'charlie@test.com', password: 'wrong' })
        .expect(401);
    });

    it('POST /api/auth/dev-login - creates dev user', () => {
      return request(app.getHttpServer())
        .post('/api/auth/dev-login')
        .send({ name: 'Dev User' })
        .expect(201)
        .expect(res => {
          expect(res.body.access_token).toBeDefined();
          jwtToken = res.body.access_token;
        });
    });

    it('GET /api/auth/me - returns authenticated user', () => {
      return request(app.getHttpServer())
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200)
        .expect(res => {
          expect(res.body.email).toBeDefined();
          expect(res.body.name).toBeDefined();
          expect(res.body).not.toHaveProperty('password');
          userId = res.body.id;
        });
    });

    it('GET /api/auth/me - rejects unauthenticated', () => {
      return request(app.getHttpServer())
        .get('/api/auth/me')
        .expect(401);
    });

    it('POST /api/auth/forgot-password - returns generic message', () => {
      return request(app.getHttpServer())
        .post('/api/auth/forgot-password')
        .send({ email: 'charlie@test.com' })
        .expect(201)
        .expect(res => {
          expect(res.body.message).toContain('If the email exists');
        });
    });

    it('POST /api/auth/forgot-password - returns same message for unknown email', () => {
      return request(app.getHttpServer())
        .post('/api/auth/forgot-password')
        .send({ email: 'nonexistent@test.com' })
        .expect(201)
        .expect(res => {
          expect(res.body.message).toContain('If the email exists');
        });
    });
  });

  // ── Tasks ─────────────────────────────────────────────

  describe('Tasks', () => {
    let taskId: string;
    let secondUserId: string;
    let secondToken: string;

    beforeAll(async () => {
      // Create a second user for ownership tests
      const res = await request(app.getHttpServer())
        .post('/api/auth/dev-login')
        .send({ name: 'Second User' });
      secondToken = res.body.access_token;

      const meRes = await request(app.getHttpServer())
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${secondToken}`);
      secondUserId = meRes.body.id;
    });

    it('POST /api/tasks - creates task', () => {
      return request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({ title: 'My Task', description: 'Task desc', priority: 'high' })
        .expect(201)
        .expect(res => {
          expect(res.body.title).toBe('My Task');
          expect(res.body.status).toBe('pending');
          expect(res.body.priority).toBe('high');
          expect(res.body.id).toBeDefined();
          taskId = res.body.id;
        });
    });

    it('POST /api/tasks - rejects missing title', () => {
      return request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({})
        .expect(400);
    });

    it('POST /api/tasks - rejects unauthenticated', () => {
      return request(app.getHttpServer())
        .post('/api/tasks')
        .send({ title: 'No Auth' })
        .expect(401);
    });

    it('GET /api/tasks - lists tasks', () => {
      return request(app.getHttpServer())
        .get('/api/tasks')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200)
        .expect(res => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThanOrEqual(1);
        });
    });

    it('GET /api/tasks?status=pending - filters by status', () => {
      return request(app.getHttpServer())
        .get('/api/tasks?status=pending')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200)
        .expect(res => {
          res.body.forEach((t: any) => expect(t.status).toBe('pending'));
        });
    });

    it('GET /api/tasks?assignedTo=X - filters by assignedTo', () => {
      return request(app.getHttpServer())
        .get('/api/tasks?assignedTo=nonexistent')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200)
        .expect(res => {
          expect(res.body).toHaveLength(0);
        });
    });

    it('GET /api/tasks/:id - returns task', () => {
      return request(app.getHttpServer())
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200)
        .expect(res => {
          expect(res.body.title).toBe('My Task');
        });
    });

    it('PATCH /api/tasks/:id - updates task', () => {
      return request(app.getHttpServer())
        .patch(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({ title: 'Updated Task', status: 'in_progress' })
        .expect(200)
        .expect(res => {
          expect(res.body.title).toBe('Updated Task');
          expect(res.body.status).toBe('in_progress');
        });
    });

    it('DELETE /api/tasks/:id - rejects non-creator', () => {
      return request(app.getHttpServer())
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${secondToken}`)
        .expect(403);
    });

    it('DELETE /api/tasks/:id - creator can delete', () => {
      return request(app.getHttpServer())
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);
    });
  });

  // ── Projects ──────────────────────────────────────────

  describe('Projects', () => {
    let projectId: string;
    let secondToken: string;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/dev-login')
        .send({ name: 'ProjUser' });
      secondToken = res.body.access_token;
    });

    it('POST /api/projects - creates project', () => {
      return request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({ name: 'My Project', description: 'A test project' })
        .expect(201)
        .expect(res => {
          expect(res.body.name).toBe('My Project');
          expect(res.body.members).toBeDefined();
          projectId = res.body.id;
        });
    });

    it('POST /api/projects - rejects missing name', () => {
      return request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({})
        .expect(400);
    });

    it('GET /api/projects - lists projects', () => {
      return request(app.getHttpServer())
        .get('/api/projects')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200)
        .expect(res => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('GET /api/projects/:id - returns project', () => {
      return request(app.getHttpServer())
        .get(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200)
        .expect(res => {
          expect(res.body.name).toBe('My Project');
        });
    });

    it('PATCH /api/projects/:id - updates project', () => {
      return request(app.getHttpServer())
        .patch(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({ name: 'Renamed Project' })
        .expect(200)
        .expect(res => {
          expect(res.body.name).toBe('Renamed Project');
        });
    });

    it('PATCH /api/projects/:id - rejects non-owner', () => {
      return request(app.getHttpServer())
        .patch(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${secondToken}`)
        .send({ name: 'Hijacked' })
        .expect(403);
    });

    it('DELETE /api/projects/:id - rejects non-owner', () => {
      return request(app.getHttpServer())
        .delete(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${secondToken}`)
        .expect(403);
    });

    it('DELETE /api/projects/:id - owner can delete', () => {
      return request(app.getHttpServer())
        .delete(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);
    });
  });

  // ── Comments ──────────────────────────────────────────

  describe('Comments', () => {
    let taskId: string;
    let commentId: string;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({ title: 'Task for comments' });
      taskId = res.body.id;
    });

    it('POST /api/tasks/:taskId/comments - creates comment', () => {
      return request(app.getHttpServer())
        .post(`/api/tasks/${taskId}/comments`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({ content: 'Nice task!' })
        .expect(201)
        .expect(res => {
          expect(res.body.content).toBe('Nice task!');
          expect(res.body.taskId).toBe(taskId);
          commentId = res.body.id;
        });
    });

    it('POST /api/tasks/:taskId/comments - rejects empty content', () => {
      return request(app.getHttpServer())
        .post(`/api/tasks/${taskId}/comments`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({})
        .expect(400);
    });

    it('GET /api/tasks/:taskId/comments - lists comments', () => {
      return request(app.getHttpServer())
        .get(`/api/tasks/${taskId}/comments`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200)
        .expect(res => {
          expect(res.body).toHaveLength(1);
          expect(res.body[0].content).toBe('Nice task!');
        });
    });

    it('DELETE /api/tasks/:taskId/comments/:id - deletes comment', () => {
      return request(app.getHttpServer())
        .delete(`/api/tasks/${taskId}/comments/${commentId}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);
    });

    it('GET /api/tasks/:taskId/comments - returns empty after delete', () => {
      return request(app.getHttpServer())
        .get(`/api/tasks/${taskId}/comments`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200)
        .expect(res => {
          expect(res.body).toHaveLength(0);
        });
    });
  });

  // ── Users ─────────────────────────────────────────────

  describe('Users', () => {
    it('GET /api/users - lists users without sensitive fields', () => {
      return request(app.getHttpServer())
        .get('/api/users')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200)
        .expect(res => {
          expect(Array.isArray(res.body)).toBe(true);
          res.body.forEach((u: any) => {
            expect(u).not.toHaveProperty('password');
            expect(u).not.toHaveProperty('passwordResetToken');
          });
        });
    });

    it('GET /api/users - rejects unauthenticated', () => {
      return request(app.getHttpServer())
        .get('/api/users')
        .expect(401);
    });
  });

  // ── Stats ─────────────────────────────────────────────

  describe('Stats', () => {
    it('GET /api/stats/dashboard - returns dashboard stats', () => {
      return request(app.getHttpServer())
        .get('/api/stats/dashboard')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200)
        .expect(res => {
          expect(res.body).toHaveProperty('totalTasks');
          expect(res.body).toHaveProperty('inProgress');
          expect(res.body).toHaveProperty('review');
          expect(res.body).toHaveProperty('completed');
          expect(res.body).toHaveProperty('overdue');
          expect(res.body).toHaveProperty('priorityTasks');
          expect(res.body).toHaveProperty('recentActivity');
          expect(res.body).toHaveProperty('weeklyCompletion');
          expect(res.body.weeklyCompletion).toHaveLength(7);
        });
    });

    it('GET /api/stats/dashboard - rejects unauthenticated', () => {
      return request(app.getHttpServer())
        .get('/api/stats/dashboard')
        .expect(401);
    });
  });
});
