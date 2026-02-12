import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { AnalyticsService } from './analytics.service';
import { TrackPageViewDto } from './dto/track-pageview.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('track')
  async trackPageView(@Body() dto: TrackPageViewDto, @Req() req: Request) {
    const ip = req.ip || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    return this.analyticsService.trackPageView(dto, ip, userAgent);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':storeId/overview')
  async getOverview(
    @Param('storeId') storeId: string,
    @CurrentUser() user: any,
  ) {
    return this.analyticsService.getOverview(storeId, user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':storeId/daily')
  async getDailyStats(
    @Param('storeId') storeId: string,
    @CurrentUser() user: any,
    @Query('days') days?: string,
  ) {
    const daysNum = days ? parseInt(days, 10) : 30;
    return this.analyticsService.getDailyStats(storeId, user.id, daysNum);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':storeId/top-products')
  async getTopProducts(
    @Param('storeId') storeId: string,
    @CurrentUser() user: any,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.analyticsService.getTopProducts(storeId, user.id, limitNum);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':storeId/recent-orders')
  async getRecentOrders(
    @Param('storeId') storeId: string,
    @CurrentUser() user: any,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 5;
    return this.analyticsService.getRecentOrders(storeId, user.id, limitNum);
  }
}
