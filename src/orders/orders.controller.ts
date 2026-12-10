import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { UUID } from 'crypto';
import { type AuthRequest, JwtAuthGuard } from '../auth/http/jwt-auth.guard.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrdersService } from './orders.service.js';

/** HTTP endpoints for orders. */
@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  /** GET /orders/:id - returns an order of the current user. */
  @Get(':id')
  getById(@Param('id', ParseUUIDPipe) orderId: UUID, @Req() req: AuthRequest) {
    return this.ordersService.findOne(req.user.id, orderId);
  }

  /** POST /orders - creates an order for the current user. */
  @Post()
  create(@Body() createOrderDto: CreateOrderDto, @Req() req: AuthRequest) {
    return this.ordersService.create(req.user.id, createOrderDto);
  }

  /** POST /orders/:id/cancel - cancels a pending order of the current user. */
  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  cancel(@Param('id', ParseUUIDPipe) orderId: UUID, @Req() req: AuthRequest) {
    return this.ordersService.cancel(req.user.id, orderId);
  }
}
