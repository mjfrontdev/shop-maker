import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StoresService } from '../stores/stores.service';
import { ProductsService } from '../products/products.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private storesService: StoresService,
    private productsService: ProductsService,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    // Verify store exists
    const store = await this.storesService.findBySlug(createOrderDto.storeSlug);

    // Validate and calculate items
    let total = 0;
    const itemsData = [];

    for (const item of createOrderDto.items) {
      const product = await this.productsService.findById(item.productId);
      
      if (product.storeId !== store.id) {
        throw new BadRequestException(`محصول ${product.title} متعلق به این فروشگاه نیست`);
      }

      if (!product.isActive) {
        throw new BadRequestException(`محصول ${product.title} در حال حاضر موجود نیست`);
      }

      const itemTotal = product.price * item.quantity;
      total += itemTotal;

      itemsData.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
      });
    }

    // Create order with items
    const order = await this.prisma.order.create({
      data: {
        storeId: store.id,
        customerName: createOrderDto.customerName,
        customerPhone: createOrderDto.customerPhone,
        customerAddress: createOrderDto.customerAddress,
        total,
        status: 'pending',
        items: {
          create: itemsData,
        },
      },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, title: true, image: true },
            },
          },
        },
        store: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    return {
      message: 'سفارش شما با موفقیت ثبت شد',
      order,
    };
  }

  async findByStore(storeSlug: string) {
    const store = await this.storesService.findBySlug(storeSlug);

    return this.prisma.order.findMany({
      where: { storeId: store.id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, title: true, image: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByStoreId(storeId: string, userId: string) {
    // Verify store ownership
    const store = await this.storesService.findById(storeId);
    if (store.ownerId !== userId) {
      throw new ForbiddenException('شما دسترسی به سفارشات این فروشگاه را ندارید');
    }

    return this.prisma.order.findMany({
      where: { storeId },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, title: true, image: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, title: true, image: true, price: true },
            },
          },
        },
        store: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('سفارش یافت نشد');
    }

    return order;
  }

  async updateStatus(id: string, userId: string, updateStatusDto: UpdateOrderStatusDto) {
    const order = await this.findById(id);
    const store = await this.storesService.findById(order.storeId);

    if (store.ownerId !== userId) {
      throw new ForbiddenException('شما دسترسی به تغییر وضعیت این سفارش را ندارید');
    }

    return this.prisma.order.update({
      where: { id },
      data: { status: updateStatusDto.status },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, title: true, image: true },
            },
          },
        },
      },
    });
  }

  // Mock payment - simulates payment process
  async mockPayment(orderId: string) {
    const order = await this.findById(orderId);

    if (order.status !== 'pending') {
      throw new BadRequestException('این سفارش قبلاً پرداخت شده است');
    }

    // Simulate payment (always successful in demo)
    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'paid' },
    });

    return {
      success: true,
      message: 'پرداخت با موفقیت انجام شد (پرداخت فیک)',
      orderId,
    };
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'در انتظار پرداخت',
      paid: 'پرداخت شده',
      processing: 'در حال پردازش',
      shipped: 'ارسال شده',
      delivered: 'تحویل داده شده',
      completed: 'تکمیل شده',
      cancelled: 'لغو شده',
    };
    return labels[status] || status;
  }
}
