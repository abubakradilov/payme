import { Test } from '@nestjs/testing';
import { INestApplication, StandardSchemaValidationPipe } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  const body = {
    name: 'Baxtiboy',
    email: 'baxti@example.com',
    password: 'secret123',
  };

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PasswordHasher)
      .useValue(new PasswordHasher({ logN: 10 }))
      .compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('register token beradi, token bilan /auth/me ishlaydi', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send(body)
      .expect(201);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({
      name: 'Baxtiboy',
      email: 'baxti@example.com',
    });
    expect(res.body.user.passwordHash).toBeUndefined();

    const me = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${res.body.accessToken}`)
      .expect(200);
    expect(me.body.id).toBe(res.body.user.id);
  });

  it("login to'g'ri parol bilan 200 va token, noto'g'ri bilan 401", async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(body)
      .expect(201);

    const ok = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'BAXTI@example.com', password: 'secret123' })
      .expect(200);
    expect(ok.body.accessToken).toEqual(expect.any(String));

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: body.email, password: 'wrong-pass' })
      .expect(401);
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'yoq@example.com', password: 'secret123' })
      .expect(401);
  });

  it("bir xil email ikki marta 409, yaroqsiz ma'lumot 400", async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(body)
      .expect(201);
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(body)
      .expect(409);
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'A', email: 'notanemail', password: '1' })
      .expect(400);
  });

  it('tokensiz yoki soxta token bilan /auth/me 401', async () => {
    await request(app.getHttpServer()).get('/auth/me').expect(401);
    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', 'Bearer abc.def.ghi')
      .expect(401);
  });
});
