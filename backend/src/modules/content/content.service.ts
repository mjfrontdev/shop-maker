import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePageDto, UpdatePageDto } from './dto/create-page.dto';
import { CreateBlogPostDto, UpdateBlogPostDto } from './dto/create-blog.dto';
import { CreateFAQDto, UpdateFAQDto } from './dto/create-faq.dto';
import { CreateBannerDto, UpdateBannerDto } from './dto/create-banner.dto';

@Injectable()
export class ContentService {
  constructor(private prisma: PrismaService) {}

  // Helper to verify store ownership
  private async verifyStoreOwnership(storeId: string, userId: string) {
    const store = await this.prisma.store.findFirst({
      where: { id: storeId, ownerId: userId },
    });

    if (!store) {
      throw new ForbiddenException('شما دسترسی به این فروشگاه ندارید');
    }

    return store;
  }

  // ==================== Pages ====================

  async createPage(dto: CreatePageDto, userId: string) {
    await this.verifyStoreOwnership(dto.storeId, userId);

    // Check if slug is unique for this store
    const existing = await this.prisma.page.findFirst({
      where: { storeId: dto.storeId, slug: dto.slug },
    });

    if (existing) {
      throw new BadRequestException('این نشانی قبلاً استفاده شده است');
    }

    return this.prisma.page.create({
      data: {
        storeId: dto.storeId,
        title: dto.title,
        slug: dto.slug,
        content: dto.content || '[]',
        isActive: dto.isActive ?? true,
        order: dto.order || 0,
      },
    });
  }

  async getPagesByStore(storeId: string) {
    return this.prisma.page.findMany({
      where: { storeId },
      orderBy: { order: 'asc' },
    });
  }

  async getPageBySlug(storeSlug: string, pageSlug: string) {
    const store = await this.prisma.store.findUnique({
      where: { slug: storeSlug },
    });

    if (!store) {
      throw new NotFoundException('فروشگاه یافت نشد');
    }

    const page = await this.prisma.page.findFirst({
      where: { storeId: store.id, slug: pageSlug, isActive: true },
      include: { blocks: { orderBy: { order: 'asc' } } },
    });

    if (!page) {
      throw new NotFoundException('صفحه یافت نشد');
    }

    return page;
  }

  async getPageById(id: string) {
    const page = await this.prisma.page.findUnique({
      where: { id },
      include: { blocks: { orderBy: { order: 'asc' } } },
    });

    if (!page) {
      throw new NotFoundException('صفحه یافت نشد');
    }

    return page;
  }

  async updatePage(id: string, dto: UpdatePageDto, userId: string) {
    const page = await this.prisma.page.findUnique({
      where: { id },
      include: { store: true },
    });

    if (!page) {
      throw new NotFoundException('صفحه یافت نشد');
    }

    await this.verifyStoreOwnership(page.storeId, userId);

    // Check slug uniqueness if changing
    if (dto.slug && dto.slug !== page.slug) {
      const existing = await this.prisma.page.findFirst({
        where: { storeId: page.storeId, slug: dto.slug, id: { not: id } },
      });

      if (existing) {
        throw new BadRequestException('این نشانی قبلاً استفاده شده است');
      }
    }

    return this.prisma.page.update({
      where: { id },
      data: dto,
    });
  }

  async deletePage(id: string, userId: string) {
    const page = await this.prisma.page.findUnique({
      where: { id },
    });

    if (!page) {
      throw new NotFoundException('صفحه یافت نشد');
    }

    await this.verifyStoreOwnership(page.storeId, userId);

    await this.prisma.page.delete({ where: { id } });

    return { message: 'صفحه با موفقیت حذف شد' };
  }

  // ==================== Blog Posts ====================

  async createBlogPost(dto: CreateBlogPostDto, userId: string) {
    await this.verifyStoreOwnership(dto.storeId, userId);

    const existing = await this.prisma.blogPost.findFirst({
      where: { storeId: dto.storeId, slug: dto.slug },
    });

    if (existing) {
      throw new BadRequestException('این نشانی قبلاً استفاده شده است');
    }

    return this.prisma.blogPost.create({
      data: {
        storeId: dto.storeId,
        title: dto.title,
        slug: dto.slug,
        excerpt: dto.excerpt,
        content: dto.content,
        image: dto.image,
        isPublished: dto.isPublished ?? false,
        publishedAt: dto.isPublished ? new Date() : null,
      },
    });
  }

  async getBlogPostsByStore(storeId: string, publishedOnly: boolean = false) {
    return this.prisma.blogPost.findMany({
      where: {
        storeId,
        ...(publishedOnly ? { isPublished: true } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBlogPostBySlug(storeSlug: string, postSlug: string) {
    const store = await this.prisma.store.findUnique({
      where: { slug: storeSlug },
    });

    if (!store) {
      throw new NotFoundException('فروشگاه یافت نشد');
    }

    const post = await this.prisma.blogPost.findFirst({
      where: { storeId: store.id, slug: postSlug, isPublished: true },
    });

    if (!post) {
      throw new NotFoundException('مطلب یافت نشد');
    }

    return post;
  }

  async getBlogPostById(id: string) {
    const post = await this.prisma.blogPost.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException('مطلب یافت نشد');
    }

    return post;
  }

  async updateBlogPost(id: string, dto: UpdateBlogPostDto, userId: string) {
    const post = await this.prisma.blogPost.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException('مطلب یافت نشد');
    }

    await this.verifyStoreOwnership(post.storeId, userId);

    // Handle publishing
    const updateData: any = { ...dto };
    if (dto.isPublished === true && !post.isPublished) {
      updateData.publishedAt = new Date();
    }

    return this.prisma.blogPost.update({
      where: { id },
      data: updateData,
    });
  }

  async deleteBlogPost(id: string, userId: string) {
    const post = await this.prisma.blogPost.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException('مطلب یافت نشد');
    }

    await this.verifyStoreOwnership(post.storeId, userId);

    await this.prisma.blogPost.delete({ where: { id } });

    return { message: 'مطلب با موفقیت حذف شد' };
  }

  // ==================== FAQs ====================

  async createFAQ(dto: CreateFAQDto, userId: string) {
    await this.verifyStoreOwnership(dto.storeId, userId);

    return this.prisma.fAQ.create({
      data: {
        storeId: dto.storeId,
        question: dto.question,
        answer: dto.answer,
        order: dto.order || 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async getFAQsByStore(storeId: string, activeOnly: boolean = false) {
    return this.prisma.fAQ.findMany({
      where: {
        storeId,
        ...(activeOnly ? { isActive: true } : {}),
      },
      orderBy: { order: 'asc' },
    });
  }

  async updateFAQ(id: string, dto: UpdateFAQDto, userId: string) {
    const faq = await this.prisma.fAQ.findUnique({
      where: { id },
    });

    if (!faq) {
      throw new NotFoundException('سوال یافت نشد');
    }

    await this.verifyStoreOwnership(faq.storeId, userId);

    return this.prisma.fAQ.update({
      where: { id },
      data: dto,
    });
  }

  async deleteFAQ(id: string, userId: string) {
    const faq = await this.prisma.fAQ.findUnique({
      where: { id },
    });

    if (!faq) {
      throw new NotFoundException('سوال یافت نشد');
    }

    await this.verifyStoreOwnership(faq.storeId, userId);

    await this.prisma.fAQ.delete({ where: { id } });

    return { message: 'سوال با موفقیت حذف شد' };
  }

  // ==================== Banners ====================

  async createBanner(dto: CreateBannerDto, userId: string) {
    await this.verifyStoreOwnership(dto.storeId, userId);

    return this.prisma.banner.create({
      data: {
        storeId: dto.storeId,
        title: dto.title,
        image: dto.image,
        link: dto.link,
        order: dto.order || 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async getBannersByStore(storeId: string, activeOnly: boolean = false) {
    return this.prisma.banner.findMany({
      where: {
        storeId,
        ...(activeOnly ? { isActive: true } : {}),
      },
      orderBy: { order: 'asc' },
    });
  }

  async getBannersByStoreSlug(storeSlug: string) {
    const store = await this.prisma.store.findUnique({
      where: { slug: storeSlug },
    });

    if (!store) {
      throw new NotFoundException('فروشگاه یافت نشد');
    }

    return this.prisma.banner.findMany({
      where: { storeId: store.id, isActive: true },
      orderBy: { order: 'asc' },
    });
  }

  async updateBanner(id: string, dto: UpdateBannerDto, userId: string) {
    const banner = await this.prisma.banner.findUnique({
      where: { id },
    });

    if (!banner) {
      throw new NotFoundException('بنر یافت نشد');
    }

    await this.verifyStoreOwnership(banner.storeId, userId);

    return this.prisma.banner.update({
      where: { id },
      data: dto,
    });
  }

  async deleteBanner(id: string, userId: string) {
    const banner = await this.prisma.banner.findUnique({
      where: { id },
    });

    if (!banner) {
      throw new NotFoundException('بنر یافت نشد');
    }

    await this.verifyStoreOwnership(banner.storeId, userId);

    await this.prisma.banner.delete({ where: { id } });

    return { message: 'بنر با موفقیت حذف شد' };
  }
}
