import { Test, TestingModule } from '@nestjs/testing';
import type { Mock } from 'vitest';
import { JwtAuthGuard } from '../auth/http/jwt-auth.guard.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';

describe('OrdersController', () => {
  let controller: OrdersController;
  let service: { findOne: Mock; create: Mock; cancel: Mock };

  beforeEach(async () => {
    service = { findOne: vi.fn(), create: vi.fn(), cancel: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [{ provide: OrdersService, useValue: service }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<OrdersController>(OrdersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
