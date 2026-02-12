import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpgradePlanDto } from './dto/upgrade-plan.dto';

@Injectable()
export class BillingService {
  constructor(private prisma: PrismaService) {}

  // ==================== Plans ====================

  async getPlans() {
    return this.prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });
  }

  async getPlanById(id: string) {
    const plan = await this.prisma.plan.findUnique({
      where: { id },
    });

    if (!plan) {
      throw new NotFoundException('پلن یافت نشد');
    }

    return plan;
  }

  async createPlan(dto: CreatePlanDto) {
    return this.prisma.plan.create({
      data: {
        name: dto.name,
        nameEn: dto.nameEn,
        price: dto.price,
        duration: dto.duration || 30,
        storesLimit: dto.storesLimit,
        productsLimit: dto.productsLimit,
        pagesLimit: dto.pagesLimit,
        features: dto.features,
        isActive: dto.isActive ?? true,
        order: dto.order || 0,
      },
    });
  }

  // ==================== Subscriptions ====================

  async getUserSubscription(userId: string) {
    const subscription = await this.prisma.subscription.findFirst({
      where: {
        userId,
        status: 'active',
        endDate: { gt: new Date() },
      },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });

    // If no active subscription, return free plan info
    if (!subscription) {
      const freePlan = await this.prisma.plan.findFirst({
        where: { price: 0, isActive: true },
      });

      return {
        subscription: null,
        plan: freePlan || {
          id: 'free',
          name: 'رایگان',
          nameEn: 'Free',
          price: 0,
          storesLimit: 2,
          productsLimit: 20,
          pagesLimit: 5,
          features: '["۲ فروشگاه", "۲۰ محصول", "۵ صفحه"]',
        },
        isActive: false,
      };
    }

    return {
      subscription,
      plan: subscription.plan,
      isActive: true,
    };
  }

  async getUserLimits(userId: string) {
    const { plan } = await this.getUserSubscription(userId);

    // Get current usage
    const storesCount = await this.prisma.store.count({
      where: { ownerId: userId },
    });

    const storeIds = await this.prisma.store.findMany({
      where: { ownerId: userId },
      select: { id: true },
    });

    const productsCount = await this.prisma.product.count({
      where: { storeId: { in: storeIds.map((s) => s.id) } },
    });

    const pagesCount = await this.prisma.page.count({
      where: { storeId: { in: storeIds.map((s) => s.id) } },
    });

    return {
      stores: {
        used: storesCount,
        limit: plan.storesLimit,
        remaining: Math.max(0, plan.storesLimit - storesCount),
      },
      products: {
        used: productsCount,
        limit: plan.productsLimit,
        remaining: Math.max(0, plan.productsLimit - productsCount),
      },
      pages: {
        used: pagesCount,
        limit: plan.pagesLimit,
        remaining: Math.max(0, plan.pagesLimit - pagesCount),
      },
    };
  }

  async canCreateStore(userId: string): Promise<boolean> {
    const limits = await this.getUserLimits(userId);
    return limits.stores.remaining > 0;
  }

  async canCreateProduct(userId: string): Promise<boolean> {
    const limits = await this.getUserLimits(userId);
    return limits.products.remaining > 0;
  }

  async canCreatePage(userId: string): Promise<boolean> {
    const limits = await this.getUserLimits(userId);
    return limits.pages.remaining > 0;
  }

  async upgradePlan(userId: string, dto: UpgradePlanDto) {
    const plan = await this.prisma.plan.findUnique({
      where: { id: dto.planId },
    });

    if (!plan) {
      throw new NotFoundException('پلن یافت نشد');
    }

    if (!plan.isActive) {
      throw new BadRequestException('این پلن فعال نیست');
    }

    // Mock payment processing
    const payment = await this.prisma.payment.create({
      data: {
        userId,
        amount: plan.price,
        status: 'completed', // Mock: immediately completed
        gateway: 'mock',
        trackingCode: `MOCK-${Date.now()}`,
        description: `خرید پلن ${plan.name}`,
      },
    });

    // Calculate end date
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + plan.duration);

    // Deactivate current subscription if exists
    await this.prisma.subscription.updateMany({
      where: { userId, status: 'active' },
      data: { status: 'expired' },
    });

    // Create new subscription
    const subscription = await this.prisma.subscription.create({
      data: {
        userId,
        planId: plan.id,
        status: 'active',
        startDate: new Date(),
        endDate,
      },
      include: { plan: true },
    });

    // Update payment with subscription id
    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { subscriptionId: subscription.id },
    });

    return {
      subscription,
      payment,
      message: 'اشتراک با موفقیت فعال شد',
    };
  }

  // ==================== Payments ====================

  async getPaymentHistory(userId: string) {
    return this.prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async checkAndEnforceLimits(userId: string, type: 'store' | 'product' | 'page') {
    const limits = await this.getUserLimits(userId);

    switch (type) {
      case 'store':
        if (limits.stores.remaining <= 0) {
          throw new ForbiddenException(
            `شما به حداکثر تعداد فروشگاه (${limits.stores.limit}) رسیده‌اید. برای ایجاد فروشگاه جدید، پلن خود را ارتقا دهید.`,
          );
        }
        break;
      case 'product':
        if (limits.products.remaining <= 0) {
          throw new ForbiddenException(
            `شما به حداکثر تعداد محصول (${limits.products.limit}) رسیده‌اید. برای افزودن محصول جدید، پلن خود را ارتقا دهید.`,
          );
        }
        break;
      case 'page':
        if (limits.pages.remaining <= 0) {
          throw new ForbiddenException(
            `شما به حداکثر تعداد صفحه (${limits.pages.limit}) رسیده‌اید. برای ایجاد صفحه جدید، پلن خود را ارتقا دهید.`,
          );
        }
        break;
    }
  }
}
