import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ContentService } from './content.service';
import { CreatePageDto, UpdatePageDto } from './dto/create-page.dto';
import { CreateBlogPostDto, UpdateBlogPostDto } from './dto/create-blog.dto';
import { CreateFAQDto, UpdateFAQDto } from './dto/create-faq.dto';
import { CreateBannerDto, UpdateBannerDto } from './dto/create-banner.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller()
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  // ==================== Pages ====================

  @UseGuards(JwtAuthGuard)
  @Post('pages')
  async createPage(@Body() dto: CreatePageDto, @CurrentUser() user: any) {
    return this.contentService.createPage(dto, user.id);
  }

  @Get('pages/store/:storeId')
  async getPagesByStore(@Param('storeId') storeId: string) {
    return this.contentService.getPagesByStore(storeId);
  }

  @Get('pages/public/:storeSlug/:pageSlug')
  async getPageBySlug(
    @Param('storeSlug') storeSlug: string,
    @Param('pageSlug') pageSlug: string,
  ) {
    return this.contentService.getPageBySlug(storeSlug, pageSlug);
  }

  @UseGuards(JwtAuthGuard)
  @Get('pages/:id')
  async getPageById(@Param('id') id: string) {
    return this.contentService.getPageById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Put('pages/:id')
  async updatePage(
    @Param('id') id: string,
    @Body() dto: UpdatePageDto,
    @CurrentUser() user: any,
  ) {
    return this.contentService.updatePage(id, dto, user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('pages/:id')
  async deletePage(@Param('id') id: string, @CurrentUser() user: any) {
    return this.contentService.deletePage(id, user.id);
  }

  // ==================== Blog Posts ====================

  @UseGuards(JwtAuthGuard)
  @Post('blog')
  async createBlogPost(
    @Body() dto: CreateBlogPostDto,
    @CurrentUser() user: any,
  ) {
    return this.contentService.createBlogPost(dto, user.id);
  }

  @Get('blog/store/:storeId')
  async getBlogPostsByStore(
    @Param('storeId') storeId: string,
    @Query('published') published?: string,
  ) {
    return this.contentService.getBlogPostsByStore(
      storeId,
      published === 'true',
    );
  }

  @Get('blog/public/:storeSlug/:postSlug')
  async getBlogPostBySlug(
    @Param('storeSlug') storeSlug: string,
    @Param('postSlug') postSlug: string,
  ) {
    return this.contentService.getBlogPostBySlug(storeSlug, postSlug);
  }

  @UseGuards(JwtAuthGuard)
  @Get('blog/:id')
  async getBlogPostById(@Param('id') id: string) {
    return this.contentService.getBlogPostById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Put('blog/:id')
  async updateBlogPost(
    @Param('id') id: string,
    @Body() dto: UpdateBlogPostDto,
    @CurrentUser() user: any,
  ) {
    return this.contentService.updateBlogPost(id, dto, user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('blog/:id')
  async deleteBlogPost(@Param('id') id: string, @CurrentUser() user: any) {
    return this.contentService.deleteBlogPost(id, user.id);
  }

  // ==================== FAQs ====================

  @UseGuards(JwtAuthGuard)
  @Post('faqs')
  async createFAQ(@Body() dto: CreateFAQDto, @CurrentUser() user: any) {
    return this.contentService.createFAQ(dto, user.id);
  }

  @Get('faqs/store/:storeId')
  async getFAQsByStore(
    @Param('storeId') storeId: string,
    @Query('active') active?: string,
  ) {
    return this.contentService.getFAQsByStore(storeId, active === 'true');
  }

  @UseGuards(JwtAuthGuard)
  @Put('faqs/:id')
  async updateFAQ(
    @Param('id') id: string,
    @Body() dto: UpdateFAQDto,
    @CurrentUser() user: any,
  ) {
    return this.contentService.updateFAQ(id, dto, user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('faqs/:id')
  async deleteFAQ(@Param('id') id: string, @CurrentUser() user: any) {
    return this.contentService.deleteFAQ(id, user.id);
  }

  // ==================== Banners ====================

  @UseGuards(JwtAuthGuard)
  @Post('banners')
  async createBanner(@Body() dto: CreateBannerDto, @CurrentUser() user: any) {
    return this.contentService.createBanner(dto, user.id);
  }

  @Get('banners/store/:storeId')
  async getBannersByStore(
    @Param('storeId') storeId: string,
    @Query('active') active?: string,
  ) {
    return this.contentService.getBannersByStore(storeId, active === 'true');
  }

  @Get('banners/public/:storeSlug')
  async getBannersByStoreSlug(@Param('storeSlug') storeSlug: string) {
    return this.contentService.getBannersByStoreSlug(storeSlug);
  }

  @UseGuards(JwtAuthGuard)
  @Put('banners/:id')
  async updateBanner(
    @Param('id') id: string,
    @Body() dto: UpdateBannerDto,
    @CurrentUser() user: any,
  ) {
    return this.contentService.updateBanner(id, dto, user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('banners/:id')
  async deleteBanner(@Param('id') id: string, @CurrentUser() user: any) {
    return this.contentService.deleteBanner(id, user.id);
  }
}
