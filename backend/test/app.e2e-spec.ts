import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('TurboScribe (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Health Check', () => {
    it('/ (GET)', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status', 'ok');
          expect(res.body).toHaveProperty('service', 'TurboScribe API');
          expect(res.body).toHaveProperty('timestamp');
        });
    });
  });

  describe('Files API', () => {
    it('/files (GET)', () => {
      return request(app.getHttpServer())
        .get('/files')
        .expect(200);
    });
  });

  describe('Transcription API', () => {
    it('/transcription (GET)', () => {
      return request(app.getHttpServer())
        .get('/transcription')
        .expect(200);
    });
  });
});
