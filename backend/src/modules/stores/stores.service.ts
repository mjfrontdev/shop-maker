import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';

@Injectable()
export class StoresService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createStoreDto: CreateStoreDto) {
    // Check if slug is unique
    const existingStore = await this.prisma.store.findUnique({
      where: { slug: createStoreDto.slug },
    });

    if (existingStore) {
      throw new ConflictException('این آدرس فروشگاه قبلاً استفاده شده است');
    }

    return this.prisma.store.create({
      data: {
        ...createStoreDto,
        ownerId: userId,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { products: true, orders: true },
        },
      },
    });
  }

  async findBySlug(slug: string) {
    const store = await this.prisma.store.findUnique({
      where: { slug },
      include: {
        owner: {
          select: { id: true, name: true },
        },
        _count: {
          select: { products: true, orders: true },
        },
      },
    });

    if (!store) {
      throw new NotFoundException('فروشگاه یافت نشد');
    }

    return store;
  }

  async findById(id: string) {
    const store = await this.prisma.store.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, name: true },
        },
        _count: {
          select: { products: true, orders: true },
        },
      },
    });

    if (!store) {
      throw new NotFoundException('فروشگاه یافت نشد');
    }

    return store;
  }

  async findByOwner(userId: string) {
    return this.prisma.store.findMany({
      where: { ownerId: userId },
      include: {
        _count: {
          select: { products: true, orders: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, userId: string, updateStoreDto: UpdateStoreDto) {
    const store = await this.findById(id);

    if (store.ownerId !== userId) {
      throw new ForbiddenException('شما دسترسی به ویرایش این فروشگاه را ندارید');
    }

    // Check if new slug is unique
    if (updateStoreDto.slug && updateStoreDto.slug !== store.slug) {
      const existingStore = await this.prisma.store.findUnique({
        where: { slug: updateStoreDto.slug },
      });
      if (existingStore) {
        throw new ConflictException('این آدرس فروشگاه قبلاً استفاده شده است');
      }
    }

    return this.prisma.store.update({
      where: { id },
      data: updateStoreDto,
      include: {
        _count: {
          select: { products: true, orders: true },
        },
      },
    });
  }

  async delete(id: string, userId: string) {
    const store = await this.findById(id);

    if (store.ownerId !== userId) {
      throw new ForbiddenException('شما دسترسی به حذف این فروشگاه را ندارید');
    }

    await this.prisma.store.delete({
      where: { id },
    });

    return { message: 'فروشگاه با موفقیت حذف شد' };
  }

  async getStats(storeId: string, userId: string) {
    const store = await this.findById(storeId);

    if (store.ownerId !== userId) {
      throw new ForbiddenException('شما دسترسی به این آمار را ندارید');
    }

    const [totalProducts, totalOrders, pendingOrders, completedOrders, totalRevenue] = await Promise.all([
      this.prisma.product.count({ where: { storeId } }),
      this.prisma.order.count({ where: { storeId } }),
      this.prisma.order.count({ where: { storeId, status: 'pending' } }),
      this.prisma.order.count({ where: { storeId, status: 'completed' } }),
      this.prisma.order.aggregate({
        where: { storeId, status: 'completed' },
        _sum: { total: true },
      }),
    ]);

    return {
      totalProducts,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalRevenue: totalRevenue._sum.total || 0,
    };
  }
}
