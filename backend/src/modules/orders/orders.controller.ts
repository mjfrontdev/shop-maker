import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  async create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @Get()
  async findByStore(@Query('store') storeSlug: string) {
    return this.ordersService.findByStore(storeSlug);
  }

  @Get('by-store/:storeId')
  @UseGuards(JwtAuthGuard)
  async findByStoreId(@Param('storeId') storeId: string, @CurrentUser() user: any) {
    return this.ordersService.findByStoreId(storeId, user.id);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.ordersService.findById(id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  async updateStatus(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateStatusDto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, user.id, updateStatusDto);
  }

  @Post(':id/pay')
  async mockPayment(@Param('id') id: string) {
    return this.ordersService.mockPayment(id);
  }
}
