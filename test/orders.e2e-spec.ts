import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import type { UUID } from 'crypto';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { OrderStatus } from '../src/orders/domain/order.js';

describe('Orders (e2e)', () => {
  const orderId: UUID = 'bbb89a35-d03b-44b1-a418-139d40c328c1';
  let app: INestApplication<App>;
  let token: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();

    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'user1@email.com', password: 'password123' })
      .expect(200);

    token = res.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /orders/:id without token -> 401', () => {
    return request(app.getHttpServer()).get(`/orders/${orderId}`).expect(401);
  });

  it('GET /orders/:id invalid token format -> 401', () => {
    return request(app.getHttpServer())
      .get(`/orders/${orderId}`)
      .set('Authorization', 'Bearer 123')
      .expect(401);
  });

  it('GET /orders/:id with non-Bearer scheme -> 401', () => {
    return request(app.getHttpServer())
      .get(`/orders/${orderId}`)
      .set('Authorization', `Basic ${token}`)
      .expect(401);
  });

  it('GET /orders/:id with token signed with a different secret -> 401', async () => {
    const forgedToken = await new JwtService({
      secret: 'wrong-secret',
    }).signAsync({
      sub: 'f950b873-be82-4a4d-a55d-ac4ff3d16ab1',
    });

    return request(app.getHttpServer())
      .get(`/orders/${orderId}`)
      .set('Authorization', `Bearer ${forgedToken}`)
      .expect(401);
  });

  it('POST /auth/login without token @Public() endpoint -> 200', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'user1@email.com', password: 'password123' })
      .expect(200);
  });

  it('GET /orders/:id with token from another user -> 404', async () => {
    const user2Res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'user2@email.com', password: 'password456' })
      .expect(200);

    const user2token = user2Res.body.accessToken;

    return request(app.getHttpServer())
      .get(`/orders/${orderId}`)
      .set('Authorization', `Bearer ${user2token}`)
      .expect(404);
  });

  it('POST /orders with invalid body -> 400', () => {
    return request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: -29 })
      .expect(400);
  });

  it('POST /orders then GET /orders/:id -> 201, 200', async () => {
    const amount = 29;
    const created = await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount })
      .expect(201);

    const orderId = created.body.id;

    const res = await request(app.getHttpServer())
      .get(`/orders/${orderId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body).toMatchObject({
      id: orderId,
      amount,
      status: OrderStatus.PENDING,
    });
  });
});
