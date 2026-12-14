import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('QR scanner (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('serves the camera scanner page', async () => {
    await request(app.getHttpServer())
      .get('/qr-scanner')
      .expect(200)
      .expect('Content-Type', /text\/html/)
      .expect(/QR-kod skaneri/);
  });

  afterEach(async () => {
    await app.close();
  });
});
