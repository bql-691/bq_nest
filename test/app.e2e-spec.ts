import { BusinessErrorEnum } from '../src/shared/domain/business_error_enum.js';
import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { configureApp } from '../src/app/http/configure_app.js';
import { PrismaService } from '../src/app/prisma/prisma_service.js';
import { PrismaProjectRepository } from '../src/features/project/infra/persistence/prisma_project_repository.js';
import { AppModule } from '../src/app_module.js';

const snapshot = {
  type: 'project/Project',
  id: 'p1',
  name: 'Canvas',
  updatedAt: 10,
  document: { type: 'project/Document', shapes: [] },
};

describe('auth and projects (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    rmSync('prisma/e2e.db', { force: true });
    execSync('npx prisma migrate deploy', {
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: 'file:./prisma/e2e.db' },
    });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  beforeEach(async () => {
    const prisma = app.get(PrismaService);
    await prisma.refreshToken.deleteMany();
    await prisma.project.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers, logs in, and saves a project snapshot', async () => {
    const server = app.getHttpServer();

    await request(server).get('/health/live').expect(200);
    await request(server).get('/health/ready').expect(200);
    await request(server).get('/docs').expect(200);
    await request(server).get('/docs/zh').expect(200);
    await request(server).get('/docs/en').expect(200);

    const zhDocs = await request(server).get('/docs-json').expect(200);
    expect(zhDocs.body.paths['/auth/login'].post.summary).toBe('登录并签发访问凭证');
    const enDocs = await request(server).get('/docs/en-json').expect(200);
    expect(enDocs.body.paths['/auth/login'].post.summary).toBe(
      'Sign in and issue access/refresh tokens',
    );

    await request(server)
      .post('/auth/register')
      .send({
        username: 'ada',
        password: 'secret1',
        confirmPassword: 'secret1',
      })
      .expect(200);

    const login = await request(server)
      .post('/auth/login')
      .send({ username: 'ada', password: 'secret1' })
      .expect(200);
    expect(login.body).toMatchObject({
      code: 200,
      message: '成功',
      data: { user: { username: 'ada', roles: ['user'] } },
    });
    const token = login.body.data.accessToken as string;
    const refreshToken = login.body.data.refreshToken as string;

    const saved = await request(server)
      .put('/projects/p1')
      .set('Authorization', `Bearer ${token}`)
      .send(snapshot)
      .expect(200);
    expect(saved.body.data).toMatchObject({
      type: 'project/Project',
      id: 'p1',
      name: 'Canvas',
    });

    const listed = await request(server)
      .get('/projects')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(listed.body.data).toHaveLength(1);
    expect(listed.body.data[0]).not.toHaveProperty('document');

    await request(server).get('/projects/p1').expect(401);

    const loaded = await request(server)
      .get('/projects/p1')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(loaded.body.data.document).toEqual(snapshot.document);

    const refreshed = await request(server)
      .post('/auth/refresh')
      .send({ refreshToken })
      .expect(200);
    expect(refreshed.body.data.accessToken).toBeTruthy();
    expect(refreshed.body.data.refreshToken).not.toBe(refreshToken);
    await request(server).post('/auth/refresh').send({ refreshToken }).expect(401);

    const repository = new PrismaProjectRepository(app.get(PrismaService));
    const stale = await repository.get('p1');
    await app.get(PrismaService).project.update({
      where: { id: 'p1' },
      data: { version: { increment: 1 } },
    });
    await expect(repository.save(stale!)).rejects.toMatchObject({
      code: BusinessErrorEnum.ProjectVersionConflict,
    });
  });

  it('returns 422 for a business rule violation', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ username: 'ada', password: 'secret1', confirmPassword: 'secret2' })
      .expect(422);

    expect(response.body).toMatchObject({
      code: 422,
      error: 'security.password_mismatch',
      message: '两次输入的密码不一致',
    });
  });

  it('returns 400 with a stable HTTP error for schema validation', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'a', password: 'secret1' })
      .expect(400);

    expect(response.body).toMatchObject({
      code: 400,
      error: 'http.bad_request',
      message: '用户名长度不能少于 3 位',
    });
  });

  it('localizes framework HTTP errors', async () => {
    const zh = await request(app.getHttpServer()).get('/missing-route').expect(404);
    expect(zh.body).toMatchObject({
      code: 404,
      error: 'http.not_found',
      message: '资源不存在',
    });

    const en = await request(app.getHttpServer())
      .get('/missing-route')
      .set('Accept-Language', 'en')
      .expect(404);
    expect(en.body).toMatchObject({
      code: 404,
      error: 'http.not_found',
      message: 'Resource not found',
    });
  });

  it('returns the business message when login fails', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'ada', password: 'secret1' })
      .expect(401);

    expect(response.body).toEqual({
      code: 401,
      error: 'security.invalid_credentials',
      message: '用户名或密码错误',
      data: null,
    });
  });

  it('translates the login error when the client asks for English', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .set('Accept-Language', 'en')
      .send({ username: 'ada', password: 'secret1' })
      .expect(401);

    expect(response.body.message).toBe('Incorrect username or password');
  });
});
