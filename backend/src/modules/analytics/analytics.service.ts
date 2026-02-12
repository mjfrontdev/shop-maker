import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TrackPageViewDto } from './dto/track-pageview.dto';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async trackPageView(dto: TrackPageViewDto, ip?: string, userAgent?: string) {
    const store = await this.prisma.store.findUnique({
      where: { slug: dto.storeSlug },
    });

    if (!store) {
      throw new NotFoundException('فروشگاه یافت نشد');
    }

    // Create page view record
    await this.prisma.pageView.create({
      data: {
        storeId: store.id,
        path: dto.path,
        ip: ip || null,
        userAgent: userAgent || null,
        referrer: dto.referrer || null,
      },
    });

    // Update or create daily stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await this.prisma.dailyStats.upsert({
      where: {
        storeId_date: {
          storeId: store.id,
          date: today,
        },
      },
      update: {
        views: { increment: 1 },
      },
      create: {
        storeId: store.id,
        date: today,
        views: 1,
        orders: 0,
        revenue: 0,
      },
    });

    return { success: true };
  }

  async getOverview(storeId: string, userId: string) {
    // Verify ownership
    const store = await this.prisma.store.findFirst({
      where: { id: storeId, ownerId: userId },
    });

    if (!store) {
      throw new NotFoundException('فروشگاه یافت نشد یا دسترسی ندارید');
    }

    // Get date ranges
    const now = new Date();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    const thisWeekStart = new Date(now);
    thisWeekStart.setDate(now.getDate() - 7);
    thisWeekStart.setHours(0, 0, 0, 0);

    const thisMonthStart = new Date(now);
    thisMonthStart.setDate(1);
    thisMonthStart.setHours(0, 0, 0, 0);

    const lastMonthStart = new Date(thisMonthStart);
    lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);

    // Get today's views
    const todayViews = await this.prisma.pageView.count({
      where: {
        storeId,
        createdAt: { gte: today },
      },
    });

    // Get this week's views
    const weekViews = await this.prisma.pageView.count({
      where: {
        storeId,
        createdAt: { gte: thisWeekStart },
      },
    });

    // Get total views
    const totalViews = await this.prisma.pageView.count({
      where: { storeId },
    });

    // Get orders stats
    const totalOrders = await this.prisma.order.count({
      where: { storeId },
    });

    const thisMonthOrders = await this.prisma.order.count({
      where: {
        storeId,
        createdAt: { gte: thisMonthStart },
      },
    });

    // Get revenue stats
    const revenueResult = await this.prisma.order.aggregate({
      where: {
        storeId,
        status: { in: ['paid', 'completed', 'delivered'] },
      },
      _sum: { total: true },
    });

    const thisMonthRevenueResult = await this.prisma.order.aggregate({
      where: {
        storeId,
        status: { in: ['paid', 'completed', 'delivered'] },
        createdAt: { gte: thisMonthStart },
      },
      _sum: { total: true },
    });

    // Get products count
    const totalProducts = await this.prisma.product.count({
      where: { storeId },
    });

    const activeProducts = await this.prisma.product.count({
      where: { storeId, isActive: true },
    });

    return {
      views: {
        today: todayViews,
        week: weekViews,
        total: totalViews,
      },
      orders: {
        total: totalOrders,
        thisMonth: thisMonthOrders,
      },
      revenue: {
        total: revenueResult._sum.total || 0,
        thisMonth: thisMonthRevenueResult._sum.total || 0,
      },
      products: {
        total: totalProducts,
        active: activeProducts,
      },
    };
  }

  async getDailyStats(storeId: string, userId: string, days: number = 30) {
    // Verify ownership
    const store = await this.prisma.store.findFirst({
      where: { id: storeId, ownerId: userId },
    });

    if (!store) {
      throw new NotFoundException('فروشگاه یافت نشد یا دسترسی ندارید');
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const stats = await this.prisma.dailyStats.findMany({
      where: {
        storeId,
        date: { gte: startDate },
      },
      orderBy: { date: 'asc' },
    });

    // Fill in missing days with zero values
    const result = [];
    const current = new Date(startDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    while (current <= today) {
      const dateStr = current.toISOString().split('T')[0];
      const existing = stats.find(
        (s) => s.date.toISOString().split('T')[0] === dateStr,
      );

      result.push({
        date: dateStr,
        views: existing?.views || 0,
        orders: existing?.orders || 0,
        revenue: existing?.revenue || 0,
      });

      current.setDate(current.getDate() + 1);
    }

    return result;
  }

  async getTopProducts(storeId: string, userId: string, limit: number = 10) {
    // Verify ownership
    const store = await this.prisma.store.findFirst({
      where: { id: storeId, ownerId: userId },
    });

    if (!store) {
      throw new NotFoundException('فروشگاه یافت نشد یا دسترسی ندارید');
    }

    // Get top products by order count
    const topProducts = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      where: {
        order: {
          storeId,
          status: { in: ['paid', 'completed', 'delivered'] },
        },
      },
      _sum: {
        quantity: true,
        price: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
      take: limit,
    });

    // Get product details
    const productIds = topProducts.map((p) => p.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    return topProducts.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return {
        id: item.productId,
        title: product?.title || 'محصول حذف شده',
        image: product?.image,
        totalSold: item._sum.quantity || 0,
        totalRevenue: item._sum.price || 0,
      };
    });
  }

  async getRecentOrders(storeId: string, userId: string, limit: number = 5) {
    // Verify ownership
    const store = await this.prisma.store.findFirst({
      where: { id: storeId, ownerId: userId },
    });

    if (!store) {
      throw new NotFoundException('فروشگاه یافت نشد یا دسترسی ندارید');
    }

    return this.prisma.order.findMany({
      where: { storeId },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  // Method to update daily stats when an order is created/updated
  async updateOrderStats(storeId: string, revenue: number) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await this.prisma.dailyStats.upsert({
      where: {
        storeId_date: {
          storeId,
          date: today,
        },
      },
      update: {
        orders: { increment: 1 },
        revenue: { increment: revenue },
      },
      create: {
        storeId,
        date: today,
        views: 0,
        orders: 1,
        revenue: revenue,
      },
    });
  }
}
