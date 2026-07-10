import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Real Estate CRM API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should reject unauthenticated requests to protected routes', () => {
    return request(app.getHttpServer())
      .get('/customers')
      .expect(401);
  });

  it('should return 401 on bad login credentials', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'nobody@example.com', password: 'wrong' })
      .expect(401);
  });

  it('should validate registration payload', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'not-an-email', password: '123' })
      .expect(400);
  });

  it('should return public property list without auth', () => {
    return request(app.getHttpServer())
      .get('/properties')
      .expect(200);
  });

  it('should return public property search without auth', () => {
    return request(app.getHttpServer())
      .get('/properties/search?location=Bole')
      .expect(200);
  });
});
