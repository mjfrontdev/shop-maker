import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StoresService } from '../stores/stores.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private storesService: StoresService,
  ) {}

  async create(userId: string, createProductDto: CreateProductDto) {
    // Verify store ownership
    const store = await this.storesService.findById(createProductDto.storeId);
    if (store.ownerId !== userId) {
      throw new ForbiddenException('شما دسترسی به این فروشگاه را ندارید');
    }

    return this.prisma.product.create({
      data: createProductDto,
      include: {
        store: {
          select: { id: true, name: true, slug: true },
        },
      },
    });
  }

  async findByStore(storeSlug: string) {
    const store = await this.storesService.findBySlug(storeSlug);
    
    return this.prisma.product.findMany({
      where: { 
        storeId: store.id,
        isActive: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByStoreId(storeId: string, includeInactive = false) {
    const where: any = { storeId };
    if (!includeInactive) {
      where.isActive = true;
    }

    return this.prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        store: {
          select: { id: true, name: true, slug: true, primaryColor: true, theme: true },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('محصول یافت نشد');
    }

    return product;
  }

  async update(id: string, userId: string, updateProductDto: UpdateProductDto) {
    const product = await this.findById(id);
    const store = await this.storesService.findById(product.storeId);

    if (store.ownerId !== userId) {
      throw new ForbiddenException('شما دسترسی به ویرایش این محصول را ندارید');
    }

    return this.prisma.product.update({
      where: { id },
      data: updateProductDto,
      include: {
        store: {
          select: { id: true, name: true, slug: true },
        },
      },
    });
  }

  async delete(id: string, userId: string) {
    const product = await this.findById(id);
    const store = await this.storesService.findById(product.storeId);

    if (store.ownerId !== userId) {
      throw new ForbiddenException('شما دسترسی به حذف این محصول را ندارید');
    }

    await this.prisma.product.delete({
      where: { id },
    });

    return { message: 'محصول با موفقیت حذف شد' };
  }

  async toggleActive(id: string, userId: string) {
    const product = await this.findById(id);
    const store = await this.storesService.findById(product.storeId);

    if (store.ownerId !== userId) {
      throw new ForbiddenException('شما دسترسی به این محصول را ندارید');
    }

    return this.prisma.product.update({
      where: { id },
      data: { isActive: !product.isActive },
    });
  }
}
